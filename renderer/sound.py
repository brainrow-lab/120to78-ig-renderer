"""릴스 소리: 저작권 걱정 없는 배경음과 화면에 맞춘 효과음을 그때그때 만든다(18초, 정해진 씨앗이라 늘 같은 소리).

혼자 돌리기: python3 renderer/sound.py --out 소리.wav --pillar 관절·통증 [--no-bgm]
나레이션이 붙어 길어진 릴스: --plan 시간표.json --sfx 효과음.wav 를 더하면 그 길이로 만들고, --out에는 배경음만, --sfx에는 효과음만 적는다(목소리와 따로 섞으려고).
시간표.json은 {"duration": 길이(초), "sfx": [효과음 아홉 개가 나는 때], "cues": [[때, "ping_a" | "ping_b" | "whoosh" | "click"], …]}. look/narrate.js가 만든다.
"""

import argparse
import io
import json
import math
import random
import struct
import wave
from pathlib import Path


def _resolve_bgm_mood(pillar: str) -> str:
    txt = str(pillar or "").strip().lower()
    if any(k in txt for k in ["대사", "식단", "혈당", "수면", "습관", "diet", "metabolic"]):
        return "warm_chill"
    if any(k in txt for k in ["안전", "운동", "근력", "유산소", "걷기", "exercise", "cardio"]):
        return "editorial_pulse"
    return "clinical_calm"


def synthesize_editorial_sfx(
    out_wav: Path,
    duration: float = 18.0,
    sr: int = 48000,
    pillar: str = "관절·통증",
    include_bgm: bool = True,
    plan: dict = None,
    sfx_wav: Path = None,
) -> str:
    """Synthesize 100% original copyright-free editorial Lo-Fi BGM + beat-synced tactile SFX.

    Zero external samples or third-party melodies — pure procedural synthesis with:
      - 3 pillar-matched studio moods (clinical_calm / editorial_pulse / warm_chill)
      - Warm stereo Rhodes electric piano + felt melody + sub-bass + lo-fi percussion
      - Subtle stereo room taps + gentle kick sidechain pump
      - Beat 3 safe-limit breach ducking (7.58-7.96s) + Beat 5 drum dropout & resolve
      - Always safe for Instagram (mute original audio to use IG trending audio) AND
        Threads/Shorts/Telegram (sounds complete out-of-the-box with zero copyright claims).
    """
    # 나레이션 릴스(plan): 길이가 늘어난 만큼 끝맺음(드럼이 빠지고 마무리 화음이 울린 뒤 사라짐)을 뒤로 옮기고, 효과음은 제 움직임이 나오는 때로 옮긴다
    if plan:
        duration = float(plan["duration"])
    at = [float(t) for t in plan["sfx"]] if plan else [1.88, 2.96, 4.00, 6.38, 7.72, 10.98, 12.22, 14.38, 15.62]
    end = duration - 18.0
    thud = at[4] - 7.72  # 그래프의 쿵 소리 앞에서 음악이 잠깐 빠지는 자리도 같이 옮긴다
    n = int(round(duration * sr))
    bgm_l = [0.0] * n
    bgm_r = [0.0] * n
    sfx_l = [0.0] * n
    sfx_r = [0.0] * n

    mood = _resolve_bgm_mood(pillar)
    rng = random.Random(12078 if mood == "clinical_calm" else (12079 if mood == "editorial_pulse" else 12080))

    # Fast 4096-entry sine lookup table for smooth polyphonic synthesis (< 2s pure Python)
    tbl_size = 4096
    tbl_mask = tbl_size - 1
    sine_tbl = [math.sin(2.0 * math.pi * i / tbl_size) for i in range(tbl_size)]
    scale_step = tbl_size / sr

    def midi_hz(m: float) -> float:
        return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

    # 3 Studio Editorial Mood Presets (all 100% original jazz-lofi 9th/7th voicings)
    presets = {
        "clinical_calm": {
            # 관절·통증: 96 BPM warm trustworthy clinic editorial (D minor 9 -> G minor 9 -> Bb maj7 -> A7sus4)
            "bpm": 96.0,
            "chords": [
                (50, [57, 60, 64, 65]),  # Dm9 (D3 bass + A3 C4 E4 F4)
                (43, [55, 58, 62, 65]),  # Gm9 (G2 bass + G3 Bb3 D4 F4)
                (46, [57, 60, 62, 65]),  # Bbmaj9 (Bb2 bass + A3 C4 D4 F4)
                (45, [55, 57, 62, 64]),  # A7sus4 (A2 bass + G3 A3 D4 E4)
            ],
            "melody": [
                (0.5, 76, 0.7), (2.0, 74, 0.6), (3.0, 72, 0.8),
                (4.5, 74, 0.7), (6.0, 72, 0.6), (7.0, 69, 0.9),
                (8.5, 74, 0.7), (10.0, 76, 0.6), (11.0, 77, 0.8),
                (12.5, 76, 0.7), (14.0, 74, 1.2),
            ],
            "kick_beats": [0.0, 1.75, 2.5],
            "rim_beats": [1.0, 3.0],
            "hat_amp": 0.028,
            "chord_amp": 0.068,
            "resolve_hz": [293.66, 349.23, 440.00, 523.25, 659.25],  # Dm9 shimmer
        },
        "editorial_pulse": {
            # 안전운동: 106 BPM crisp athletic magazine groove (Am9 -> Fmaj9 -> Cmaj9 -> G6/9)
            "bpm": 106.0,
            "chords": [
                (45, [55, 59, 60, 64]),  # Am9
                (41, [53, 57, 60, 64]),  # Fmaj9
                (48, [55, 59, 62, 64]),  # Cmaj9
                (43, [55, 57, 59, 62]),  # G6/9
            ],
            "melody": [
                (0.0, 76, 0.55), (1.5, 79, 0.5), (2.5, 76, 0.6),
                (4.0, 72, 0.6), (5.5, 76, 0.55), (6.5, 74, 0.7),
                (8.0, 76, 0.55), (9.5, 79, 0.55), (10.5, 81, 0.7),
                (12.0, 79, 0.6), (13.5, 76, 1.1),
            ],
            "kick_beats": [0.0, 1.5, 2.5],
            "rim_beats": [1.0, 3.0],
            "hat_amp": 0.036,
            "chord_amp": 0.066,
            "resolve_hz": [261.63, 329.63, 392.00, 493.88, 587.33],  # Cmaj9 shimmer
        },
        "warm_chill": {
            # 대사·식단: 100 BPM bright morning acoustic chill (Cmaj9 -> Bm7 -> Am9 -> D9sus4)
            "bpm": 100.0,
            "chords": [
                (48, [55, 59, 62, 64]),  # Cmaj9
                (47, [54, 57, 59, 62]),  # Bm7
                (45, [55, 59, 60, 64]),  # Am9
                (50, [57, 60, 64, 67]),  # D11/9sus4
            ],
            "melody": [
                (0.5, 79, 0.65), (1.75, 76, 0.55), (3.0, 74, 0.7),
                (4.5, 74, 0.65), (5.75, 71, 0.55), (7.0, 69, 0.8),
                (8.5, 76, 0.65), (9.75, 79, 0.55), (11.0, 76, 0.7),
                (12.5, 74, 0.7), (14.0, 79, 1.2),
            ],
            "kick_beats": [0.0, 1.75, 2.5],
            "rim_beats": [1.0, 3.0],
            "hat_amp": 0.030,
            "chord_amp": 0.066,
            "resolve_hz": [261.63, 329.63, 392.00, 440.00, 587.33],  # C6/9 shimmer
        },
    }
    cfg = presets[mood]
    beat_sec = 60.0 / cfg["bpm"]
    bar_sec = beat_sec * 4.0

    # Pre-synthesize crisp warm drum one-shots (reused across every bar -> ultra-fast!)
    kick_len = int(0.24 * sr)
    kick_buf = [0.0] * kick_len
    k_phase = 0.0
    for i in range(kick_len):
        u = i / kick_len
        freq = 112.0 * math.exp(-u * 14.0) + 45.0
        k_phase += 2.0 * math.pi * freq / sr
        env = (1.0 - math.exp(-u * 140.0)) * math.exp(-u * 6.8)
        thump = math.sin(k_phase) * env
        click = math.sin(2.0 * math.pi * 1650.0 * (i / sr)) * math.exp(-u * 110.0) * 0.14
        kick_buf[i] = (thump + click) * 0.25

    rim_len = int(0.095 * sr)
    rim_buf = [0.0] * rim_len
    ry1 = 0.0
    for i in range(rim_len):
        u = i / rim_len
        t = i / sr
        env = math.exp(-u * 20.0)
        wood = (
            math.sin(2.0 * math.pi * 820.0 * t) * 0.55
            + math.sin(2.0 * math.pi * 1490.0 * t) * 0.35
        ) * math.exp(-u * 30.0)
        nx = rng.uniform(-1.0, 1.0)
        ry1 += 0.35 * (nx - ry1)
        brush = (nx - ry1) * env * 0.55
        rim_buf[i] = (wood + brush) * 0.13

    hat_len = int(0.052 * sr)
    hat_buf = [0.0] * hat_len
    hy1 = 0.0
    for i in range(hat_len):
        u = i / hat_len
        nx = rng.uniform(-1.0, 1.0)
        hy1 += 0.55 * (nx - hy1)
        hp = nx - hy1
        hat_buf[i] = hp * math.exp(-u * 16.0)

    def add_rhodes_note(t0: float, freq: float, dur: float, amp: float, pan: float = 0.0, bright: float = 0.22):
        start = int(t0 * sr)
        length = min(int(dur * sr), n - start)
        if length <= 0 or start >= n:
            return
        step_l = (freq * 0.9992) * scale_step
        step_r = (freq * 1.0008) * scale_step
        ph_l = 0.0
        ph_r = 0.0
        gl = amp * (0.72 - 0.24 * pan)
        gr = amp * (0.72 + 0.24 * pan)
        inv_sr = 1.0 / sr
        attack_k = 55.0
        decay_k = 1.45 / max(dur, 0.35)
        tine_k = 9.5
        for i in range(length):
            t = i * inv_sr
            env = (1.0 - math.exp(-t * attack_k)) * math.exp(-t * decay_k)
            if i > length - 1200:
                env *= (length - i) / 1200.0
            tine_env = bright * math.exp(-t * tine_k)
            idx_l = int(ph_l) & tbl_mask
            idx_r = int(ph_r) & tbl_mask
            idx2_l = (idx_l << 1) & tbl_mask
            idx2_r = (idx_r << 1) & tbl_mask
            idx3_l = (idx_l * 3) & tbl_mask
            idx3_r = (idx_r * 3) & tbl_mask
            sl = (sine_tbl[idx_l] + 0.22 * sine_tbl[idx2_l] + tine_env * sine_tbl[idx3_l]) * env
            sr_v = (sine_tbl[idx_r] + 0.22 * sine_tbl[idx2_r] + tine_env * sine_tbl[idx3_r]) * env
            k = start + i
            bgm_l[k] += sl * gl
            bgm_r[k] += sr_v * gr
            ph_l += step_l
            ph_r += step_r

    def add_sub_bass(t0: float, freq: float, dur: float, amp: float = 0.14):
        start = int(t0 * sr)
        length = min(int(dur * sr), n - start)
        if length <= 0 or start >= n:
            return
        step = freq * scale_step
        ph = 0.0
        inv_sr = 1.0 / sr
        for i in range(length):
            t = i * inv_sr
            env = (1.0 - math.exp(-t * 32.0)) * math.exp(-t * 0.55)
            if i > length - 1400:
                env *= (length - i) / 1400.0
            idx = int(ph) & tbl_mask
            idx2 = (idx << 1) & tbl_mask
            s = (sine_tbl[idx] + 0.16 * sine_tbl[idx2]) * env * amp
            k = start + i
            bgm_l[k] += s
            bgm_r[k] += s
            ph += step

    def stamp_mono(buf_src, t0: float, gain_l: float, gain_r: float):
        start = int(t0 * sr)
        length = min(len(buf_src), n - start)
        if length <= 0 or start < 0:
            return
        for i in range(length):
            v = buf_src[i]
            k = start + i
            bgm_l[k] += v * gain_l
            bgm_r[k] += v * gain_r

    kick_times = []
    if include_bgm:
        # Lay down 4-bar chord progressions + sub-bass + felt melody across 0.0 .. 17.5s
        n_bars = int(math.ceil(duration / bar_sec)) + 1
        for bar_idx in range(n_bars):
            bar_t0 = bar_idx * bar_sec
            # 늘어난 릴스에서는 마무리 화음이 울리기 시작한 뒤에 새 화음을 치지 않는다
            if bar_t0 >= (15.18 + end if plan else 15.8):
                break
            bass_m, chord_ms = cfg["chords"][bar_idx % 4]
            # Warm sub-bass on beat 1 (and gentle pickup on beat 3.5 before Beat 5)
            add_sub_bass(bar_t0, midi_hz(bass_m), min(bar_sec * 0.92, duration - bar_t0), amp=0.135)
            if bar_t0 + 2.5 * beat_sec < 14.3 + end:
                add_sub_bass(bar_t0 + 2.5 * beat_sec, midi_hz(bass_m), beat_sec * 1.15, amp=0.085)

            # Warm strummed Rhodes chord (subtle 18ms roll for organic human feel!)
            chord_dur = min(bar_sec * 1.06, duration - bar_t0)
            for vi, m in enumerate(chord_ms):
                pan = -0.35 + 0.70 * (vi / max(len(chord_ms) - 1, 1))
                add_rhodes_note(bar_t0 + vi * 0.018, midi_hz(m), chord_dur, amp=cfg["chord_amp"], pan=pan, bright=0.18)
            # Soft ghost chord re-strike on beat 2.5 for modern chill groove
            t_ghost = bar_t0 + 2.5 * beat_sec
            if t_ghost < 14.2 + end:
                for vi, m in enumerate(chord_ms[1:]):
                    pan = -0.28 + 0.56 * (vi / max(len(chord_ms) - 2, 1))
                    add_rhodes_note(t_ghost + vi * 0.014, midi_hz(m), beat_sec * 1.35, amp=cfg["chord_amp"] * 0.52, pan=pan, bright=0.14)

            # Drums play from 0.0s until Beat 5 dropout (14.4s)
            if bar_t0 < 14.3 + end:
                for kb in cfg["kick_beats"]:
                    tk = bar_t0 + kb * beat_sec
                    if tk < 14.35 + end and not (7.52 + thud <= tk <= 7.98 + thud):
                        stamp_mono(kick_buf, tk, 1.0, 1.0)
                        kick_times.append(tk)
                for rb in cfg["rim_beats"]:
                    tr = bar_t0 + rb * beat_sec
                    if tr < 14.35 + end and not (7.52 + thud <= tr <= 7.98 + thud):
                        stamp_mono(rim_buf, tr, 0.88, 1.05)
                # Brushed swung 8th-note hi-hat
                for step_i in range(8):
                    swing = 0.022 if (step_i % 2 == 1) else 0.0
                    th = bar_t0 + step_i * (beat_sec * 0.5) + swing
                    if th < 14.35 + end and not (7.52 + thud <= th <= 7.98 + thud):
                        vel = cfg["hat_amp"] * (1.0 if step_i % 2 == 0 else 0.58)
                        stamp_mono(hat_buf, th, vel * 1.15, vel * 0.82)

        # Delicate felt electric-piano top motif (cycles cleanly over 4 bars)
        cycle_len = bar_sec * 4.0
        for cyc in range(int(math.ceil(duration / cycle_len)) + 1):
            base_t = cyc * cycle_len
            for b_off, m_note, dur_b in cfg["melody"]:
                tm = base_t + b_off * beat_sec
                if tm < 15.2 + end and not (7.55 + thud <= tm <= 8.05 + thud):
                    add_rhodes_note(tm, midi_hz(m_note), dur_b * beat_sec * 1.25, amp=0.052, pan=0.22, bright=0.32)

        # Beat 5 Brand Ending warm resolving chord pad (15.50 -> 18.0s)
        for vi, fz in enumerate(cfg["resolve_hz"]):
            pan = -0.45 + 0.90 * (vi / max(len(cfg["resolve_hz"]) - 1, 1))
            add_rhodes_note(15.48 + end + vi * 0.032, fz, 2.50, amp=0.058, pan=pan, bright=0.26)

        # Subtle stereo studio room ambiance (3 fixed cross-channel reflections -> warm spatial depth!)
        taps = [(int(0.031 * sr), 0.16, 0.09), (int(0.067 * sr), 0.08, 0.13), (int(0.113 * sr), 0.07, 0.06)]
        wet_l = list(bgm_l)
        wet_r = list(bgm_r)
        for d_samp, gl, gr in taps:
            for i in range(d_samp, n):
                wet_l[i] += bgm_r[i - d_samp] * gl
                wet_r[i] += bgm_l[i - d_samp] * gr
        bgm_l, bgm_r = wet_l, wet_r

        # Apply smooth Beat-3 Breach Ducking (7.55-8.05s) + Intro/Outro Fades + Gentle Kick Pump
        fade, d0, d1, d2, d3 = 17.05 + end, 7.50 + thud, 7.64 + thud, 7.96 + thud, 8.22 + thud
        for i in range(n):
            t = i / sr
            gain = 1.0
            if t < 0.08:
                gain *= t / 0.08
            elif t > fade:
                u = min(1.0, (t - fade) / 0.95)
                gain *= 0.5 * (1.0 + math.cos(math.pi * u))
            # Dramatic Beat-3 Breach dropout right before & during the 7.72s breach impact
            if d0 <= t < d1:
                gain *= 1.0 - 0.78 * ((t - d0) / 0.14)
            elif d1 <= t < d2:
                gain *= 0.22
            elif d2 <= t < d3:
                gain *= 0.22 + 0.78 * ((t - d2) / 0.26)
            bgm_l[i] *= gain
            bgm_r[i] *= gain

    # ------------------------------------------------------------------
    # Tactile Beat-Synced Editorial SFX Layer (always cleanly above BGM)
    # ------------------------------------------------------------------
    def add_whoosh(t0: float, dur: float = 0.24, amp: float = 0.105):
        start = int(t0 * sr)
        length = int(dur * sr)
        y1 = y2 = 0.0
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                env = math.sin(math.pi * u) ** 1.6
                alpha = 0.06 + 0.14 * math.sin(math.pi * u)
                x = rng.uniform(-1.0, 1.0)
                y1 += alpha * (x - y1)
                y2 += alpha * (y1 - y2)
                v = y2 * env * amp
                sfx_l[idx] += v * (1.15 - 0.3 * u)
                sfx_r[idx] += v * (0.85 + 0.3 * u)

    def add_soft_ping(t0: float, f1: float = 540.0, f2: float = 810.0, dur: float = 0.12, amp: float = 0.095):
        start = int(t0 * sr)
        length = int(dur * sr)
        phase = 0.0
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                env = (1.0 - math.exp(-u * 35.0)) * math.exp(-u * 6.5)
                freq = f1 + (f2 - f1) * (u ** 0.5)
                phase += 2.0 * math.pi * freq / sr
                v = (math.sin(phase) + 0.25 * math.sin(2.0 * phase)) * env * amp
                sfx_l[idx] += v
                sfx_r[idx] += v

    def add_breach_thud(t0: float, dur: float = 0.26, amp: float = 0.30):
        start = int(t0 * sr)
        length = int(dur * sr)
        phase = 0.0
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                env = (1.0 - math.exp(-u * 85.0)) * math.exp(-u * 7.0)
                freq = 132.0 * math.exp(-u * 1.45) + 44.0
                phase += 2.0 * math.pi * freq / sr
                click = math.sin(2.0 * math.pi * 1420.0 * (i / sr)) * math.exp(-u * 65.0) * 0.24
                v = (math.sin(phase) * env + click) * amp
                sfx_l[idx] += v
                sfx_r[idx] += v

    def add_switch_click(t0: float, dur: float = 0.055, amp: float = 0.22):
        start = int(t0 * sr)
        length = int(dur * sr)
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                t = i / sr
                env = math.exp(-u * 18.0)
                tone = (
                    math.sin(2.0 * math.pi * 1900.0 * t) * 0.55
                    + math.sin(2.0 * math.pi * 920.0 * t) * 0.45
                    + math.sin(2.0 * math.pi * 340.0 * t) * 0.35
                )
                v = tone * env * amp
                sfx_l[idx] += v
                sfx_r[idx] += v

    def add_warm_resolve(t0: float, dur: float = 0.55, amp: float = 0.09):
        start = int(t0 * sr)
        length = int(dur * sr)
        f_a, f_b, f_c = cfg["resolve_hz"][0], cfg["resolve_hz"][2], cfg["resolve_hz"][4]
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                t = i / sr
                env = (1.0 - math.exp(-u * 28.0)) * math.exp(-u * 3.8)
                sig = (
                    math.sin(2.0 * math.pi * f_a * t) * 0.50
                    + math.sin(2.0 * math.pi * f_b * t) * 0.32
                    + math.sin(2.0 * math.pi * f_c * t) * 0.20
                )
                v = sig * env * amp
                sfx_l[idx] += v
                sfx_r[idx] += v

    add_soft_ping(at[0], 520.0, 780.0, 0.12, 0.095)
    add_whoosh(at[1], 0.25, 0.105)
    add_soft_ping(at[2], 420.0, 560.0, 0.10, 0.08)
    add_whoosh(at[3], 0.25, 0.105)
    add_breach_thud(at[4], 0.26, 0.30)
    add_whoosh(at[5], 0.25, 0.105)
    add_switch_click(at[6], 0.055, 0.22)
    add_whoosh(at[7], 0.25, 0.105)
    add_warm_resolve(at[8], 0.55, 0.09)

    # 나레이션의 보충 표시가 나올 때 내는 작은 소리. 원래 효과음과 같은 소리를 더 작게 낸다(핑 -4.5dB, 바람 -8dB, 딸깍 -16dB)
    for t, kind in (plan or {}).get("cues", []):
        if kind == "ping_a":
            add_soft_ping(float(t), 520.0, 780.0, 0.12, 0.095 * 0.6)
        elif kind == "ping_b":
            add_soft_ping(float(t), 420.0, 560.0, 0.10, 0.08 * 0.6)
        elif kind == "whoosh":
            add_whoosh(float(t), 0.25, 0.105 * 0.4)
        elif kind == "click":
            add_switch_click(float(t), 0.055, 0.22 * 0.16)

    def write(path, left, right):
        with wave.open(str(path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            frames = bytearray(n * 4)
            pack_into = struct.pack_into
            tanh = math.tanh
            for i in range(n):
                vl = tanh(left[i] * 1.12) * 0.90
                vr = tanh(right[i] * 1.12) * 0.90
                il = max(-32767, min(32767, int(vl * 32767)))
                ir = max(-32767, min(32767, int(vr * 32767)))
                pack_into("<hh", frames, i * 4, il, ir)
            wf.writeframes(frames)

    if sfx_wav:
        write(out_wav, bgm_l, bgm_r)
        write(sfx_wav, sfx_l, sfx_r)
    else:
        write(out_wav, [a + b for a, b in zip(bgm_l, sfx_l)], [a + b for a, b in zip(bgm_r, sfx_r)])

    return mood


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--pillar", default="")
    ap.add_argument("--no-bgm", action="store_true")
    ap.add_argument("--plan")
    ap.add_argument("--sfx")
    a = ap.parse_args()
    synthesize_editorial_sfx(
        Path(a.out),
        pillar=a.pillar,
        include_bgm=not a.no_bgm,
        plan=json.load(io.open(a.plan, encoding="utf8")) if a.plan else None,
        sfx_wav=Path(a.sfx) if a.sfx else None,
    )
    print(_resolve_bgm_mood(a.pillar))
