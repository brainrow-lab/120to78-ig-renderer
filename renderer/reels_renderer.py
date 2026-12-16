"""Production Master v3 Editorial Reels Renderer (9:16, 1080x1920, 18.0s, 30fps).

Implements the kr-editorial-reels specification:
  - 100% polite Korean (해요체) defaults for Instagram Reels
  - 2026 Instagram Reels UI Safe Zone: X = 64..934px (870w), Y = 268..1484px (1216h)
  - 0.00-0.72s Full-Contrast Hero Hold (3:4 profile grid safe + 3s scroll-stop)
  - Beat 2 auto-branches Full-Bleed Cinema Photo (2A) vs Clinical Metric Contrast (2B)
  - Beat 3 Safe-Limit Breach Flash + Micro-Shake + 1px Sports-Medical SVG Schematic
  - Beat 4 Hardware Protocol Switch Snap + STOP RULE
  - Beat 5 DM Share Prompt (Sends per reach) + Approved B2 Black Brand Back Cover + Seamless Loop
  - Deterministic copyright-free minimal editorial SFX (48kHz Stereo AAC 128k)
  - Pre-baked 256x256 film grain PNG tile + BT.709 H.264 High 4.0 +faststart (< 5.5 MB)
"""

import argparse
import asyncio
import base64
import datetime as dt
import html
import io
import json
import math
import os
import random
import struct
import subprocess
import tempfile
import time
import wave
from pathlib import Path
from typing import Any, Dict, Optional

from PIL import Image
from playwright.async_api import async_playwright

from render_carousel import resolve_photo_and_meta
from schematics import build_schematic_svg
from templates import FONT_LINKS


def esc(v: Any, default: str = "") -> str:
    s = str(v).strip() if v is not None else ""
    return html.escape(s if s else default)


def make_noise_tile_uri() -> str:
    rng = random.Random(12078)
    px = bytes(rng.randint(0, 255) for _ in range(256 * 256))
    im = Image.frombytes("L", (256, 256), px)
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def synthesize_editorial_sfx(out_wav: Path, duration: float = 18.0, sr: int = 48000) -> None:
    """Synthesize subtle, copyright-free minimal tactile SFX cues synced to exact beats."""
    n = int(round(duration * sr))
    buf = [0.0] * n
    rng = random.Random(42)

    def add_whoosh(t0: float, dur: float = 0.24, amp: float = 0.085):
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
                buf[idx] += y2 * env * amp

    def add_soft_ping(t0: float, f1: float = 540.0, f2: float = 810.0, dur: float = 0.11, amp: float = 0.085):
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
                buf[idx] += (math.sin(phase) + 0.25 * math.sin(2.0 * phase)) * env * amp

    def add_breach_thud(t0: float, dur: float = 0.24, amp: float = 0.24):
        start = int(t0 * sr)
        length = int(dur * sr)
        phase = 0.0
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                env = (1.0 - math.exp(-u * 80.0)) * math.exp(-u * 7.5)
                freq = 128.0 * math.exp(-u * 1.4) + 46.0
                phase += 2.0 * math.pi * freq / sr
                click = math.sin(2.0 * math.pi * 1350.0 * (i / sr)) * math.exp(-u * 65.0) * 0.22
                buf[idx] += (math.sin(phase) * env + click) * amp

    def add_switch_click(t0: float, dur: float = 0.055, amp: float = 0.18):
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
                buf[idx] += tone * env * amp

    def add_warm_resolve(t0: float, dur: float = 0.45, amp: float = 0.095):
        start = int(t0 * sr)
        length = int(dur * sr)
        for i in range(length):
            idx = start + i
            if 0 <= idx < n:
                u = i / length
                t = i / sr
                env = (1.0 - math.exp(-u * 28.0)) * math.exp(-u * 4.2)
                sig = (
                    math.sin(2.0 * math.pi * 293.66 * t) * 0.55
                    + math.sin(2.0 * math.pi * 440.00 * t) * 0.35
                    + math.sin(2.0 * math.pi * 587.33 * t) * 0.18
                )
                buf[idx] += sig * env * amp

    add_soft_ping(1.88, 520.0, 780.0, 0.11, 0.085)
    add_whoosh(2.96, 0.25, 0.09)
    add_soft_ping(4.00, 420.0, 560.0, 0.09, 0.07)
    add_whoosh(6.38, 0.25, 0.09)
    add_breach_thud(7.72, 0.24, 0.24)
    add_whoosh(10.98, 0.25, 0.09)
    add_switch_click(12.22, 0.055, 0.18)
    add_whoosh(14.38, 0.25, 0.09)
    add_warm_resolve(15.62, 0.45, 0.095)

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in buf:
            v = math.tanh(s) * 0.92
            iv = max(-32767, min(32767, int(v * 32767)))
            frames += struct.pack("<hh", iv, iv)
        wf.writeframes(frames)


def fit_reel_h1(l1: str, l2: str, base: int = 78) -> int:
    longest = max(len(l1), len(l2))
    if longest <= 12:
        return base
    if longest <= 15:
        return max(66, base - 8)
    if longest <= 18:
        return max(58, base - 16)
    return 52


def build_reel_html(
    data: Dict[str, Any],
    photo_uri: Optional[str],
    photo_meta: Dict[str, Any],
    noise_uri: str,
) -> str:
    s1 = data.get("slide1", {})
    s2 = data.get("slide2", {})
    s3 = data.get("slide3", {})
    s4 = data.get("slide4", {})
    bc = data.get("back_cover", {}) if isinstance(data.get("back_cover"), dict) else {}

    issue_num = esc(data.get("issue_number", "01"), "01")
    pillar = esc(data.get("pillar", "안전운동"), "안전운동")
    body_part = str(data.get("body_part") or "무릎")
    dm_cta = esc(data.get("dm_share_cta") or s2.get("dm_share_cta"), "운동할 때 관절이 불편한 친구에게 보내주세요")

    # Beat 1 (Hook Cover)
    s1_eye = esc(s1.get("eyebrow_en"), "Clinical Movement Note")
    s1_l1_raw = str(s1.get("headline_line1") or "100kg 때 하던 운동,").strip()
    s1_l2_raw = str(s1.get("headline_line2") or "80kg 땐 달라야 해요.").strip()
    h1_size = fit_reel_h1(s1_l1_raw, s1_l2_raw, 78)
    s1_sub1 = esc(s1.get("subcopy_line1"), "체중이 바뀌었는데 운동을 그대로 두면 관절이 먼저 무너져요.")
    s1_sub2_pre_raw = esc(s1.get("subcopy_line2_prefix"), "직접 42kg 빼며 정리한")
    s1_sub2_pre = f"{s1_sub2_pre_raw} " if s1_sub2_pre_raw else ""
    s1_sub2_bold = esc(s1.get("subcopy_line2_bold"), "체중 구간별 안전 운동 기준이에요.")
    s1_left = esc(s1.get("strip_left"), "OVERLOAD RISK")
    s1_right = esc(s1.get("strip_right"), "SAFE PROTOCOL")

    # Beat 2 (2A Full-Bleed Cinema Documentary vs 2B Clinical Metric Contrast)
    s2_eye = esc(s2.get("eyebrow_en"), "Field Observation")
    s2_l1 = esc(s2.get("headline_line1"), "체중이 무거울 땐 뛰는 것보다")
    s2_l2 = esc(
        s2.get("headline_line2") or (str(s2.get("headline_accent") or "") + str(s2.get("headline_line2_tail") or "")),
        "경사 걷기가 훨씬 안전해요.",
    )
    s2_kp = esc(s2.get("key_point"), "체중 구간에 맞는 운동 선택이 관절을 지켜요.")
    fig_cap = esc(s2.get("fig_caption") or photo_meta.get("fig_caption_default"), "FIG. 01 — FIELD CONTEXT SCENE")
    fig_meta = esc(s2.get("fig_meta") or photo_meta.get("fig_meta_default"), f"{pillar}")

    has_photo = bool(photo_uri)
    if has_photo:
        obj_pos = esc(s2.get("photo_position") or photo_meta.get("object_position"), "center 54%")
        is_proof = str(s2.get("photo_mode") or photo_meta.get("photo_mode") or "").strip().lower() == "proof"
        b2_tag = "FIELD EVIDENCE // REAL CASE" if is_proof else f"FIELD SCENE // {pillar}"
        beat2_html = f"""
  <section class="scene" id="beat2" style="background:#0B0C0E;color:#F4F2EC;z-index:20;clip-path:inset(100% 0 0 0);">
    <img id="b2_photo" src="{photo_uri}" style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;object-position:{obj_pos};filter:contrast(1.06) brightness(0.92);transform-origin:center 52%;" />
    <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(11,12,14,0.88) 0%, rgba(11,12,14,0.72) 22%, rgba(11,12,14,0.22) 44%, rgba(11,12,14,0.18) 60%, rgba(11,12,14,0.84) 76%, rgba(11,12,14,0.96) 100%);"></div>
    <div style="position:absolute;top:0;bottom:0;left:64px;width:1px;background:rgba(244,242,236,0.12);"></div>
    <div style="position:absolute;top:0;bottom:0;left:934px;width:1px;background:rgba(244,242,236,0.12);"></div>
    <div class="grain-fast-dark"></div>

    <div class="safe-box">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(244,242,236,0.28);">
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="width:9px;height:9px;background:#53B896;display:inline-block;"></span>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;letter-spacing:0.12em;color:#F4F2EC;">{b2_tag}</span>
          </div>
          <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;color:#F4F2EC;">02 / 05</span>
        </div>

        <div style="margin-top:34px;">
          <div class="mask-wrap"><div id="b2_eye" style="font-family:'Instrument Serif',serif;font-style:italic;font-size:36px;color:#8FD0B9;margin-bottom:10px;">{s2_eye}</div></div>
          <div class="mask-wrap"><div id="b2_l1" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:60px;line-height:1.2;letter-spacing:-0.03em;color:#F4F2EC;">{s2_l1}</div></div>
          <div class="mask-wrap"><div id="b2_l2" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:60px;line-height:1.2;letter-spacing:-0.03em;color:#53B896;margin-top:6px;">{s2_l2}</div></div>
        </div>
      </div>

      <div style="flex:1;"></div>

      <div style="display:flex;flex-direction:column;gap:20px;">
        <div id="b2_meta" style="display:flex;justify-content:space-between;align-items:center;font-family:'IBM Plex Mono',monospace;font-size:14px;color:rgba(244,242,236,0.78);padding-bottom:12px;border-bottom:1px solid rgba(244,242,236,0.22);">
          <span>{fig_cap}</span>
          <span style="color:#53B896;font-weight:600;">{fig_meta}</span>
        </div>

        <div id="b2_kp" style="background:rgba(17,18,20,0.88);border:1px solid rgba(83,184,150,0.48);color:#F4F2EC;padding:24px 28px;display:flex;align-items:center;gap:14px;">
          <span style="width:10px;height:10px;background:#53B896;display:inline-block;flex-shrink:0;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#53B896;flex-shrink:0;letter-spacing:0.1em;">KEY POINT</span>
          <span style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:26px;color:#F4F2EC;">{s2_kp}</span>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;">
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;color:rgba(244,242,236,0.82);">120TO78 LAB</span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;color:rgba(244,242,236,0.72);">@120to78_fit</span>
        </div>
      </div>
    </div>
  </section>"""
    else:
        ml = s2.get("metric_left", {})
        mr = s2.get("metric_right", {})
        beat2_html = f"""
  <section class="scene" id="beat2" style="background:#EBE9E3;color:#131416;z-index:20;clip-path:inset(100% 0 0 0);">
    <div style="position:absolute;top:0;bottom:0;left:64px;width:1px;background:rgba(19,20,22,0.07);"></div>
    <div style="position:absolute;top:0;bottom:0;left:934px;width:1px;background:rgba(19,20,22,0.07);"></div>
    <div class="grain-fast-light"></div>
    <div id="b2_photo" style="display:none;"></div>

    <div class="safe-box">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="width:9px;height:9px;background:#D9432B;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;letter-spacing:0.12em;">CLINICAL CASE // {pillar}</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">02 / 05</span>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:42px;">
        <div>
          <div class="mask-wrap"><div id="b2_eye" style="font-family:'Instrument Serif',serif;font-style:italic;font-size:36px;color:#1C6B54;margin-bottom:10px;">{s2_eye}</div></div>
          <div class="mask-wrap"><div id="b2_l1" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:58px;line-height:1.22;letter-spacing:-0.03em;color:#131416;">{s2_l1}</div></div>
          <div class="mask-wrap"><div id="b2_l2" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:58px;line-height:1.22;letter-spacing:-0.03em;color:#1C6B54;margin-top:6px;">{s2_l2}</div></div>
        </div>

        <div id="b2_meta" style="display:grid;grid-template-columns:1fr 1fr;border-top:2px solid #131416;border-bottom:2px solid #131416;">
          <div style="padding:32px 26px 32px 0;border-right:1px solid rgba(19,20,22,0.18);">
            <div style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#D9432B;letter-spacing:0.1em;">{esc(ml.get('tag'), '01 · OVERLOAD RISK')}</div>
            <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:88px;line-height:0.92;color:#D9432B;margin:14px 0 12px;">{esc(ml.get('value'), '5.0')}<span style="font-size:44px;">{esc(ml.get('unit'), '×')}</span></div>
            <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:26px;color:#131416;">{esc(ml.get('title'), '고충격 과부하')}</div>
            <div style="font-family:'Pretendard',sans-serif;font-size:21px;color:#5A5955;margin-top:8px;">{esc(ml.get('desc'), '관절이 먼저 무리해요')}</div>
          </div>
          <div style="padding:32px 0 32px 26px;background:rgba(28,107,84,0.05);">
            <div style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#1C6B54;letter-spacing:0.1em;">{esc(mr.get('tag'), '02 · SAFE SHIFT')}</div>
            <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:88px;line-height:0.92;color:#1C6B54;margin:14px 0 12px;">{esc(mr.get('value'), '≤2.2')}<span style="font-size:44px;">{esc(mr.get('unit'), '×')}</span></div>
            <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:26px;color:#131416;">{esc(mr.get('title'), '관절 안전 기준')}</div>
            <div style="font-family:'Pretendard',sans-serif;font-size:21px;color:#5A5955;margin-top:8px;">{esc(mr.get('desc'), '부담을 절반 이하로 줄여요')}</div>
          </div>
        </div>

        <div id="b2_kp" style="background:#111214;color:#F4F2EC;padding:24px 28px;display:flex;align-items:center;gap:14px;">
          <span style="width:10px;height:10px;background:#4FA387;display:inline-block;flex-shrink:0;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#4FA387;flex-shrink:0;">KEY POINT</span>
          <span style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:25px;">{s2_kp}</span>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:18px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;">@120to78_fit</span>
      </div>
    </div>
  </section>"""

    # Beat 3 (Biomechanics Safe-Limit Breach)
    s3_eye = esc(s3.get("eyebrow_en"), "Clinical Mechanism")
    s3_l1 = esc(s3.get("headline_line1"), "뛸 때 앞무릎에")
    s3_l2 = esc(s3.get("headline_line2"), "충격이 꽂히는 이유")
    s3_punch_raw = str(data.get("reel_b3_punch") or s3.get("body_line2") or s3.get("body_line1") or "체중이 무거울수록 착지 충격이 배수로 꽂혀요.").strip()
    if len(s3_punch_raw) > 28:
        s3_punch_raw = s3_punch_raw[:27].rstrip(" ,.") + "."
    s3_punch = html.escape(s3_punch_raw)
    s3_title = esc(s3.get("chart_title"), "FIG. 03 — JOINT LOAD COMPARISON")
    unit = str(s3.get("unit") or "×")
    suffix = str(s3.get("readout_suffix") or " BW")
    decimals = int(s3.get("decimals", 1))
    safe_thresh = float(s3.get("safe_threshold", 2.2))
    bars = s3.get("bars") if isinstance(s3.get("bars"), list) and len(s3.get("bars")) >= 3 else [
        {"label": "평지 걷기", "sub": "SAFE", "value": 1.5},
        {"label": "경사 걷기", "sub": "SAFE LIMIT", "value": 2.2},
        {"label": "러닝 · 점핑 · 버피", "sub": "OVERLOAD · PAUSE", "value": 5.0},
    ]
    b0, b1, b2 = bars[0], bars[1], bars[2]
    v0, v1, v2 = float(b0.get("value", 1.5)), float(b1.get("value", 2.2)), float(b2.get("value", 5.0))
    max_val = max(float(s3.get("max_value", 0) or 0), v0, v1, v2, safe_thresh * 1.35, 1.0)
    bar_track_w = 640.0
    px_per_unit = bar_track_w / max_val
    w0 = max(24.0, min(bar_track_w, v0 * px_per_unit))
    w1 = max(24.0, min(bar_track_w, v1 * px_per_unit))
    w_safe = max(60.0, min(500.0, safe_thresh * px_per_unit))

    def fmt_v(val: float) -> str:
        return f"{val:.{decimals}f}{unit}" if decimals > 0 else f"{int(round(val))}{unit}"

    schematic_svg = build_schematic_svg(
        body_part=body_part,
        pillar=str(data.get("pillar") or "안전운동"),
        peak_label=f"{fmt_v(v0)}{suffix}",
        vector_label=str(s3.get("vector_label") or "IMPACT VECTOR"),
    )

    # Beat 4 (Protocol Switch)
    s4_l1 = esc(s4.get("headline_line1"), "체중이 바뀌면")
    s4_l2 = esc(s4.get("headline_line2"), "운동 기준도 바뀌어요.")
    stop_t = esc(s4.get("row_stop", {}).get("left_title"), "러닝·점핑·버피 중단")
    stop_s = esc(s4.get("row_stop", {}).get("left_sub"), "관절 충격 5배 차단")
    core_t = esc(s4.get("row_core", {}).get("right_title"), "주 3–4회 근력 50분")
    core_s = esc(s4.get("row_core", {}).get("right_sub"), "하체·둔근 관절 지지")
    goal_t = esc(s4.get("row_goal", {}).get("right_title"), "요요 방어")
    stop_rule = esc(s4.get("stop_rule"), "관절이 찝히거나 찌릿하면 구간 상관없이 즉시 멈추셔야 해요.")

    # Beat 5 (B2 Back Cover)
    bc_eye = esc(bc.get("eyebrow_en"), "Stop Breaking. Start Building.")
    bc_red = esc(bc.get("slogan_line1_accent"), "살만 빼는")
    bc_tail = esc(bc.get("slogan_line1_tail"), "운동 말고,")
    bc_l2 = esc(bc.get("slogan_line2"), "몸이 오래 버티는 기준.")
    bc_handle = esc(bc.get("handle"), "@120to78_fit")
    bc_sub = esc(bc.get("subtitle"), "9년 차 물리치료사 · 트레이너가 기록하는 관절·운동·식단 기준")

    cfg_js = json.dumps({
        "startVal": v0, "peakVal": v2, "safeVal": safe_thresh,
        "pxPerUnit": px_per_unit, "unit": unit, "suffix": suffix,
        "decimals": decimals, "hasPhoto": has_photo,
    }, ensure_ascii=False)

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
{FONT_LINKS}
<style>
  html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #111214; }}
  .stage {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
  .scene {{ position: absolute; inset: 0; width: 1080px; height: 1920px; }}
  .safe-box {{
    position: absolute; left: 64px; width: 870px; top: 268px; height: 1216px;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 28px 0 20px; z-index: 20;
  }}
  .mask-wrap {{ overflow: hidden; }}
  .grain-fast-dark {{
    position: absolute; inset: 0; pointer-events: none; z-index: 25;
    background-image: url('{noise_uri}'); background-repeat: repeat;
    opacity: 0.028; mix-blend-mode: screen;
  }}
  .grain-fast-light {{
    position: absolute; inset: 0; pointer-events: none; z-index: 25;
    background-image: url('{noise_uri}'); background-repeat: repeat;
    opacity: 0.032; mix-blend-mode: multiply;
  }}
  .progress-rail {{
    position: absolute; left: 64px; width: 870px; top: 268px; height: 3px;
    display: grid; grid-template-columns: 3.1fr 3.4fr 4.6fr 3.4fr 3.5fr; gap: 8px; z-index: 100;
  }}
  .p-seg {{ position: relative; background: rgba(244,242,236,0.2); overflow: hidden; height: 3px; }}
  .p-fill {{ position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: #4FA387; }}
</style>
</head>
<body>
<div class="stage kr">

  <div class="progress-rail">
    <div class="p-seg"><div class="p-fill" id="pf0"></div></div>
    <div class="p-seg"><div class="p-fill" id="pf1"></div></div>
    <div class="p-seg"><div class="p-fill" id="pf2"></div></div>
    <div class="p-seg"><div class="p-fill" id="pf3"></div></div>
    <div class="p-seg"><div class="p-fill" id="pf4"></div></div>
  </div>

  <!-- BEAT 1 (0.00 - 3.10s) -->
  <section class="scene" id="beat1" style="background:#111214;color:#F4F2EC;z-index:10;">
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 22% 32%, rgba(79,163,135,0.11) 0%, transparent 55%), radial-gradient(circle at 80% 78%, rgba(217,67,43,0.06) 0%, transparent 48%);"></div>
    <div style="position:absolute;top:0;bottom:0;left:64px;width:1px;background:rgba(244,242,236,0.065);"></div>
    <div style="position:absolute;top:0;bottom:0;left:934px;width:1px;background:rgba(244,242,236,0.065);"></div>
    <div style="position:absolute;top:118px;left:64px;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:210px;line-height:0.8;color:rgba(244,242,236,0.025);pointer-events:none;letter-spacing:0.04em;">ISSUE {issue_num}</div>
    <div style="position:absolute;bottom:140px;right:64px;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:180px;line-height:0.8;color:rgba(79,163,135,0.03);pointer-events:none;letter-spacing:0.06em;">120→78</div>
    <div class="grain-fast-dark"></div>

    <div class="safe-box">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:20px;border-bottom:1px solid rgba(244,242,236,0.16);">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="width:9px;height:9px;background:#4FA387;display:inline-block;"></span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:30px;letter-spacing:0.08em;">120TO78 LAB</span>
          <span style="color:rgba(244,242,236,0.25);">/</span>
          <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;letter-spacing:0.12em;color:#8E8D88;">ISSUE {issue_num} · {pillar}</span>
        </div>
        <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;color:#4FA387;letter-spacing:0.1em;">01 / 05</span>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:50px;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-family:'Instrument Serif',serif;font-style:italic;font-size:38px;color:#8FBAA9;">{s1_eye}</span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;color:#787873;letter-spacing:0.12em;">PT 9Y NOTE</span>
        </div>

        <div>
          <h1 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:{h1_size}px;line-height:1.22;letter-spacing:-0.03em;">
            <div id="b1_l1" style="color:#F4F2EC;">{esc(s1_l1_raw)}</div>
            <div id="b1_l2" style="color:#4FA387;margin-top:10px;">{esc(s1_l2_raw)}</div>
          </h1>
          <p id="b1_sub" style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:29px;line-height:1.62;letter-spacing:-0.015em;color:#A8A7A1;margin-top:36px;">
            {s1_sub1}<br/>
            {s1_sub2_pre}<strong style="color:#F4F2EC;font-weight:600;">{s1_sub2_bold}</strong>
          </p>
        </div>

        <div style="padding-top:30px;border-top:1px solid rgba(244,242,236,0.16);display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;justify-content:space-between;font-family:'IBM Plex Mono',monospace;font-size:14px;letter-spacing:0.1em;">
            <span id="b1_lblL" style="color:#D9432B;font-weight:600;">■ {s1_left}</span>
            <span id="b1_lblR" style="color:#4FA387;font-weight:600;">{s1_right} ■</span>
          </div>
          <svg viewBox="0 0 870 28" width="100%" style="display:block;overflow:visible;">
            <line x1="0" y1="14" x2="870" y2="14" stroke="rgba(244,242,236,0.18)" stroke-width="1.2"/>
            <defs><linearGradient id="b1Grad" x1="170" y1="0" x2="700" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#D9432B"/><stop offset="100%" stop-color="#4FA387"/></linearGradient></defs>
            <line id="b1_beam" x1="170" y1="14" x2="700" y2="14" stroke="url(#b1Grad)" stroke-width="3.2"/>
            <circle cx="170" cy="14" r="6" fill="#D9432B"/>
            <circle id="b1_dotR" cx="700" cy="14" r="6" fill="#4FA387"/>
            <circle id="b1_pulse" cx="700" cy="14" r="12" fill="none" stroke="#4FA387" stroke-width="2" stroke-opacity="0"/>
          </svg>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid rgba(244,242,236,0.16);">
        <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;color:#F4F2EC;">@120to78_fit <span style="color:#787873;margin-left:10px;">9년 차 물리치료사</span></span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;color:#4FA387;letter-spacing:0.12em;">REEL REPORT · 18S</span>
      </div>
    </div>
  </section>

  <!-- BEAT 2 (3.10 - 6.50s) -->
  {beat2_html}

  <!-- BEAT 3 (6.50 - 11.10s) -->
  <section class="scene" id="beat3" style="background:#EBE9E3;color:#131416;z-index:30;clip-path:inset(0 0 0 100%);">
    <div style="position:absolute;top:0;bottom:0;left:64px;width:1px;background:rgba(19,20,22,0.07);"></div>
    <div style="position:absolute;top:0;bottom:0;left:934px;width:1px;background:rgba(19,20,22,0.07);"></div>
    <div style="position:absolute;top:110px;left:64px;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:200px;line-height:0.8;color:rgba(19,20,22,0.03);pointer-events:none;">LOAD</div>
    <div class="grain-fast-light"></div>

    <div class="safe-box">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:20px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="width:9px;height:9px;background:#1C6B54;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;letter-spacing:0.12em;">BIOMECHANICS // {esc(body_part)}</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">03 / 05</span>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:42px;">
        <div style="display:grid;grid-template-columns:1fr 276px;gap:18px;align-items:center;">
          <div>
            <div class="mask-wrap"><div id="b3_eye" style="font-family:'Instrument Serif',serif;font-style:italic;font-size:34px;color:#1C6B54;margin-bottom:10px;">{s3_eye}</div></div>
            <div class="mask-wrap"><div id="b3_l1" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:56px;line-height:1.2;letter-spacing:-0.03em;color:#131416;">{s3_l1}</div></div>
            <div class="mask-wrap"><div id="b3_l2" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:56px;line-height:1.2;letter-spacing:-0.03em;color:#D9432B;margin-top:4px;">{s3_l2}</div></div>
            <p id="b3_punch" style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:26px;line-height:1.5;color:#4E4D49;margin-top:22px;">{s3_punch}</p>
          </div>
          <div style="border-left:1px solid rgba(19,20,22,0.16);padding-left:14px;display:flex;justify-content:center;align-items:center;overflow:hidden;height:290px;">
            <div style="transform:scale(0.76);transform-origin:center center;margin-left:-18px;">{schematic_svg}</div>
          </div>
        </div>

        <div style="border-top:2px solid #131416;border-bottom:2px solid #131416;padding:30px 0;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:22px;font-family:'IBM Plex Mono',monospace;font-size:14px;">
            <span style="color:#5A5955;">{s3_title}</span>
            <span id="safeHeadLbl" class="tab" style="color:#1C6B54;font-weight:600;">SAFE LIMIT ≤ {fmt_v(safe_thresh)}</span>
          </div>

          <svg viewBox="0 0 870 294" width="100%" style="display:block;overflow:visible;">
            <line id="safeLine" x1="{w_safe:.1f}" y1="0" x2="{w_safe:.1f}" y2="284" stroke="#1C6B54" stroke-width="2" stroke-dasharray="5 5"/>
            <text id="safeLineTxt" x="{w_safe + 10:.1f}" y="18" font-family="IBM Plex Mono" font-size="13" font-weight="600" fill="#1C6B54">SAFE LIMIT</text>

            <g>
              <text x="0" y="56" font-family="Paperlogy" font-size="26" font-weight="600" fill="#131416">{esc(b0.get('label'), '안전 동작 1')}</text>
              <rect x="0" y="70" width="640" height="22" fill="rgba(19,20,22,0.07)"/>
              <rect x="0" y="70" width="{w0:.1f}" height="22" fill="#1C6B54"/>
              <text x="868" y="90" text-anchor="end" font-family="Barlow Condensed" font-size="36" font-weight="800" fill="#1C6B54">{fmt_v(v0)}</text>
            </g>

            <g>
              <text x="0" y="146" font-family="Paperlogy" font-size="26" font-weight="600" fill="#131416">{esc(b1.get('label'), '안전 동작 2')}</text>
              <rect x="0" y="160" width="640" height="22" fill="rgba(19,20,22,0.07)"/>
              <rect x="0" y="160" width="{w1:.1f}" height="22" fill="#2A7B62"/>
              <text x="868" y="180" text-anchor="end" font-family="Barlow Condensed" font-size="36" font-weight="800" fill="#2A7B62">{fmt_v(v1)}</text>
            </g>

            <g>
              <text x="0" y="236" font-family="Paperlogy" font-size="27" font-weight="700" fill="#D9432B">{esc(b2.get('label'), '과부하 동작')}</text>
              <g id="ovGroup" opacity="0">
                <text x="342" y="235" font-family="IBM Plex Mono" font-size="15" font-weight="600" fill="#D9432B">■ OVERLOAD · PAUSE</text>
              </g>
              <rect x="0" y="250" width="640" height="26" fill="rgba(217,67,43,0.10)"/>
              <rect id="barDanger" x="0" y="250" width="{w0:.1f}" height="26" fill="#D9432B"/>
              <text id="valDanger" x="868" y="274" text-anchor="end" font-family="Barlow Condensed" font-size="46" font-weight="800" fill="#D9432B">{fmt_v(v0)}</text>
            </g>
          </svg>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;">@120to78_fit</span>
      </div>
    </div>
  </section>

  <!-- BEAT 4 (11.10 - 14.50s) -->
  <section class="scene" id="beat4" style="background:#111214;color:#F4F2EC;z-index:40;clip-path:inset(100% 0 0 0);">
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 54%, rgba(79,163,135,0.10) 0%, transparent 56%);"></div>
    <div style="position:absolute;top:0;bottom:0;left:64px;width:1px;background:rgba(244,242,236,0.065);"></div>
    <div style="position:absolute;top:0;bottom:0;left:934px;width:1px;background:rgba(244,242,236,0.065);"></div>
    <div style="position:absolute;top:114px;left:64px;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:200px;line-height:0.8;color:rgba(79,163,135,0.03);pointer-events:none;">SHIFT</div>
    <div class="grain-fast-dark"></div>

    <div class="safe-box">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:20px;border-bottom:1px solid rgba(244,242,236,0.16);">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="width:9px;height:9px;background:#4FA387;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;letter-spacing:0.14em;color:#8E8D88;">PROTOCOL SHIFT // ACTION</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">04 / 05</span>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:42px;">
        <div>
          <div class="mask-wrap"><div id="b4_eye" style="font-family:'Instrument Serif',serif;font-style:italic;font-size:36px;color:#8FBAA9;margin-bottom:12px;">Clinical Exercise Prescription</div></div>
          <div class="mask-wrap"><div id="b4_l1" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:64px;line-height:1.22;letter-spacing:-0.03em;color:#F4F2EC;">{s4_l1}</div></div>
          <div class="mask-wrap"><div id="b4_l2" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:64px;line-height:1.22;letter-spacing:-0.03em;color:#4FA387;margin-top:4px;">{s4_l2}</div></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:22px;">
          <div id="b4_stop" style="padding:28px 32px;border:1px solid rgba(217,67,43,0.52);background:rgba(217,67,43,0.08);display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#E05D47;letter-spacing:0.14em;margin-bottom:8px;">✕ STOP · 멈춰야 할 습관</div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:38px;color:#F4F2EC;">{stop_t}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:23px;color:#B0A9A6;margin-top:6px;">{stop_s}</div>
            </div>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;color:#E05D47;font-weight:600;">OFF</span>
          </div>

          <div style="display:flex;align-items:center;justify-content:center;gap:18px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;color:#8E8D88;letter-spacing:0.14em;">SWITCH</span>
            <svg width="84" height="36" viewBox="0 0 84 36" fill="none">
              <rect x="1.5" y="1.5" width="81" height="33" rx="16.5" stroke="rgba(244,242,236,0.35)" stroke-width="1.5" fill="rgba(255,255,255,0.03)"/>
              <circle id="b4_knob" cx="20" cy="18" r="11" fill="#D9432B"/>
            </svg>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#4FA387;letter-spacing:0.14em;">ON</span>
          </div>

          <div id="b4_core" style="padding:30px 32px;border:2px solid #4FA387;background:rgba(79,163,135,0.14);display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#53B896;letter-spacing:0.14em;margin-bottom:8px;">● CORE SHIFT · 오늘부터 실행</div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:40px;color:#53B896;">{core_t}</div>
              <div style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:24px;color:#F4F2EC;margin-top:8px;">{core_s} → {goal_t}</div>
            </div>
          </div>
        </div>

        <div id="b4_rule" style="border-top:1px solid rgba(244,242,236,0.16);padding-top:22px;display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#D9432B;display:inline-block;flex-shrink:0;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;color:#E05D47;flex-shrink:0;">STOP RULE</span>
          <span style="font-family:'Pretendard',sans-serif;font-size:22px;color:#C8C6C0;">{stop_rule}</span>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid rgba(244,242,236,0.16);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;color:#8E8D88;">@120to78_fit</span>
      </div>
    </div>
  </section>

  <!-- BEAT 5 (14.50 - 18.00s): DM SHARE + B2 BLACK BACK COVER -->
  <section class="scene" id="beat5" style="background:#0C0D0F;color:#F4F2EC;z-index:50;clip-path:inset(0 0 100% 0);">
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 26% 36%, rgba(217,67,43,0.08) 0%, transparent 45%), radial-gradient(circle at 74% 58%, rgba(79,163,135,0.12) 0%, transparent 52%);"></div>
    <div class="grain-fast-dark"></div>

    <div class="safe-box" style="padding:36px 0 16px;">
      <div style="flex:1;border:1px solid rgba(244,242,236,0.16);padding:44px 44px;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
        <div id="b5_dm" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding-bottom:26px;border-bottom:1px solid rgba(244,242,236,0.12);">
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <span style="width:8px;height:8px;background:#D9432B;display:inline-block;"></span>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;letter-spacing:0.18em;color:#53B896;">SEND TO A FRIEND · DM 공유</span>
            <span style="width:8px;height:8px;background:#53B896;display:inline-block;"></span>
          </div>
          <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:29px;color:#F4F2EC;">{dm_cta}</div>
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;gap:38px;">
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:40px;color:#A8A7A1;">{bc_eye}</div>

          <h2 id="b5_slogan" style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:60px;line-height:1.28;letter-spacing:-0.03em;color:#F4F2EC;">
            <span style="color:#E05D47;">{bc_red}</span> {bc_tail}<br/>
            <span style="color:#53B896;">{bc_l2}</span>
          </h2>

          <div style="width:480px;display:flex;align-items:center;gap:16px;">
            <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#D9432B;letter-spacing:0.1em;">120KG</span>
            <div style="flex:1;height:2px;background:rgba(244,242,236,0.15);position:relative;">
              <div id="b5_beamFill" style="position:absolute;left:0;top:0;bottom:0;width:0%;background:linear-gradient(90deg, #D9432B 0%, #53B896 100%);"></div>
              <span style="position:absolute;left:0;top:-4px;width:10px;height:10px;border-radius:50%;background:#D9432B;"></span>
              <span id="b5_dotEnd" style="position:absolute;right:0;top:-4px;width:10px;height:10px;border-radius:50%;background:#53B896;opacity:0;"></span>
            </div>
            <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#53B896;letter-spacing:0.1em;">78KG · 5Y</span>
          </div>

          <div id="b5_id" style="display:flex;flex-direction:column;align-items:center;gap:14px;">
            <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:88px;line-height:0.92;letter-spacing:0.05em;color:#F4F2EC;">{bc_handle}</div>
            <div style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:22px;color:#9A9993;">{bc_sub}</div>
          </div>
        </div>

        <div style="border-top:1px solid rgba(244,242,236,0.14);padding-top:24px;display:grid;grid-template-columns:1fr 1px 1fr;align-items:center;">
          <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;letter-spacing:0.16em;color:#53B896;">+ FOLLOW</span>
            <span style="font-family:'Pretendard',sans-serif;font-size:20px;color:#E6E4DE;">매주 수·토 새 리포트 받기</span>
          </div>
          <div style="height:42px;background:rgba(244,242,236,0.14);"></div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600;letter-spacing:0.16em;color:#E05D47;">BOOKMARK</span>
            <span style="font-family:'Pretendard',sans-serif;font-size:20px;color:#E6E4DE;">운동 전 꺼내 보려면 저장</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div id="loopVeil" style="position:absolute;inset:0;background:#111214;opacity:0;z-index:80;pointer-events:none;"></div>
</div>

<script>
const CFG = {cfg_js};
function clamp(v, a, b) {{ return Math.max(a, Math.min(b, v)); }}
function easeOutCubic(x) {{ const t = clamp(x,0,1); return 1 - Math.pow(1 - t, 3); }}
function easeInOutCubic(x) {{ const t = clamp(x,0,1); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }}
function easeOutExpo(x) {{ const t = clamp(x,0,1); return t === 1 ? 1 : 1 - Math.pow(2, -10*t); }}
function spring(dt, omega = 14, zeta = 0.82) {{
  if (dt <= 0) return 0;
  if (dt >= 0.72) return 1;
  const wd = omega * Math.sqrt(Math.max(0.001, 1 - zeta * zeta));
  const env = Math.exp(-zeta * omega * dt);
  return clamp(1 - env * (Math.cos(wd * dt) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * dt)), 0, 1.03);
}}
function fmtNum(v) {{ return CFG.decimals > 0 ? v.toFixed(CFG.decimals) : String(Math.round(v)); }}
function revealY(el, dt, dist = 38) {{
  if (!el) return;
  const sp = spring(dt, 14, 0.84);
  el.style.transform = `translateY(${{((1 - sp) * dist).toFixed(1)}}px)`;
  el.style.opacity = clamp(sp, 0, 1).toFixed(3);
}}

const BEATS = [[0.0, 3.1], [3.1, 6.5], [6.5, 11.1], [11.1, 14.5], [14.5, 18.0]];

window.setFrame = function(t) {{
  for (let i = 0; i < 5; i++) {{
    const [a, b] = BEATS[i];
    const p = clamp((t - a) / (b - a), 0, 1);
    document.getElementById('pf' + i).style.width = (p * 100).toFixed(1) + '%';
  }}
  const isLight = (t >= 6.45 && t < 11.05) || (!CFG.hasPhoto && t >= 3.05 && t < 6.45);
  document.querySelectorAll('.p-seg').forEach(el => {{
    el.style.background = isLight ? 'rgba(19,20,22,0.16)' : 'rgba(244,242,236,0.20)';
  }});

  // BEAT 1
  const b1_l1 = document.getElementById('b1_l1');
  const b1_l2 = document.getElementById('b1_l2');
  const b1_beam = document.getElementById('b1_beam');
  const b1_dotR = document.getElementById('b1_dotR');
  const b1_pulse = document.getElementById('b1_pulse');
  let b1_op1 = 1.0, b1_op2 = 1.0, b1_y2 = 0, b1_bx2 = 700, b1_pr = 12, b1_pop = 0;
  if (t < 0.72) {{
  }} else if (t < 1.12) {{
    const p = easeOutCubic((t - 0.72) / 0.40);
    b1_op2 = 1.0 - 0.68 * p; b1_y2 = 10 * p; b1_bx2 = 700 - 530 * p;
  }} else if (t < 2.00) {{
    const p = easeInOutCubic((t - 1.12) / 0.88);
    const sp = spring(t - 1.24, 15, 0.80);
    b1_op1 = 1.0 - 0.44 * p;
    b1_op2 = 0.32 + 0.68 * clamp(sp, 0, 1);
    b1_y2 = 10 * (1 - sp);
    b1_bx2 = 170 + 530 * p;
    if (p > 0.72) {{
      const q = (p - 0.72) / 0.28;
      b1_pr = 12 + 20 * q; b1_pop = 0.88 * (1 - q);
    }}
  }} else {{
    b1_op1 = 0.56; b1_op2 = 1.0; b1_y2 = 0; b1_bx2 = 700;
  }}
  b1_l1.style.opacity = b1_op1.toFixed(3);
  b1_l2.style.opacity = b1_op2.toFixed(3);
  b1_l2.style.transform = `translateY(${{b1_y2.toFixed(1)}}px)`;
  b1_beam.setAttribute('x2', b1_bx2.toFixed(1));
  b1_dotR.setAttribute('opacity', (b1_bx2 > 665 ? 1 : 0.4).toFixed(2));
  b1_pulse.setAttribute('r', b1_pr.toFixed(1));
  b1_pulse.setAttribute('stroke-opacity', b1_pop.toFixed(3));

  // BEAT 2
  const w2 = easeInOutCubic((t - 2.92) / 0.26);
  document.getElementById('beat2').style.clipPath = `inset(${{((1 - w2) * 100).toFixed(2)}}% 0 0 0)`;
  const b2_dt = Math.max(0, t - 3.10);
  if (CFG.hasPhoto) {{
    const kbScale = 1.03 + 0.085 * clamp(b2_dt / 3.4, 0, 1);
    const kbTy = -14 * clamp(b2_dt / 3.4, 0, 1);
    document.getElementById('b2_photo').style.transform = `scale(${{kbScale.toFixed(4)}}) translateY(${{kbTy.toFixed(1)}}px)`;
  }}
  revealY(document.getElementById('b2_eye'), t - 3.12, 26);
  revealY(document.getElementById('b2_l1'), t - 3.20, 44);
  revealY(document.getElementById('b2_l2'), t - 3.30, 44);
  revealY(document.getElementById('b2_meta'), t - 3.65, 18);
  revealY(document.getElementById('b2_kp'), t - 3.92, 34);

  // BEAT 3
  const w3 = easeInOutCubic((t - 6.34) / 0.26);
  document.getElementById('beat3').style.clipPath = `inset(0 0 0 ${{((1 - w3) * 100).toFixed(2)}}%)`;
  revealY(document.getElementById('b3_eye'), t - 6.52, 22);
  revealY(document.getElementById('b3_l1'), t - 6.60, 40);
  revealY(document.getElementById('b3_l2'), t - 6.70, 40);
  revealY(document.getElementById('b3_punch'), t - 6.82, 22);

  const breachP = easeOutExpo((t - 7.35) / 1.65);
  const curVal = CFG.startVal + (CFG.peakVal - CFG.startVal) * breachP;
  document.getElementById('barDanger').setAttribute('width', (curVal * CFG.pxPerUnit).toFixed(1));
  document.getElementById('valDanger').textContent = fmtNum(curVal) + CFG.unit;

  const crossed = curVal >= CFG.safeVal;
  const breachDt = Math.max(0, t - 7.72);
  document.getElementById('safeLine').setAttribute('stroke', crossed ? '#D9432B' : '#1C6B54');
  document.getElementById('safeLine').setAttribute('stroke-width', crossed && breachDt < 0.25 ? '3.2' : '2');
  document.getElementById('safeLineTxt').setAttribute('fill', crossed ? '#D9432B' : '#1C6B54');
  document.getElementById('safeHeadLbl').style.color = crossed ? '#D9432B' : '#1C6B54';

  const ovGroup = document.getElementById('ovGroup');
  const ovOp = crossed ? clamp(breachDt / 0.18, 0, 1) : 0;
  const shakeX = crossed && breachDt < 0.35 ? Math.sin(breachDt * 52) * Math.exp(-breachDt * 12) * 4.5 : 0;
  ovGroup.setAttribute('opacity', ovOp.toFixed(3));
  ovGroup.setAttribute('transform', `translate(${{shakeX.toFixed(1)}}, 0)`);

  const bwEl = document.getElementById('bwReadout');
  if (bwEl) bwEl.textContent = fmtNum(curVal) + CFG.unit + CFG.suffix;
  const arrEl = document.getElementById('forceArrow');
  if (arrEl) {{
    const off = 22 * (1 - breachP);
    arrEl.setAttribute('transform', `translate(${{off.toFixed(1)}}, ${{(-off * 0.2).toFixed(1)}})`);
  }}
  const patEl = document.getElementById('patella');
  if (patEl) patEl.setAttribute('fill-opacity', (0.08 + 0.46 * breachP).toFixed(3));
  const rngEl = document.getElementById('patellaRing');
  if (rngEl) {{
    let rr = 16, rop = 0;
    if (crossed && t < 10.6) {{
      const pp = (breachDt % 1.0) / 1.0;
      rr = 16 + 26 * pp; rop = 0.85 * (1 - pp);
    }}
    rngEl.setAttribute('r', rr.toFixed(1));
    rngEl.setAttribute('stroke-opacity', rop.toFixed(3));
  }}

  // BEAT 4
  const w4 = easeInOutCubic((t - 10.94) / 0.26);
  document.getElementById('beat4').style.clipPath = `inset(${{((1 - w4) * 100).toFixed(2)}}% 0 0 0)`;
  revealY(document.getElementById('b4_eye'), t - 11.12, 22);
  revealY(document.getElementById('b4_l1'), t - 11.20, 42);
  revealY(document.getElementById('b4_l2'), t - 11.30, 42);
  const swP = easeInOutCubic((t - 11.95) / 0.50);
  const knob = document.getElementById('b4_knob');
  knob.setAttribute('cx', (20 + 44 * swP).toFixed(1));
  knob.setAttribute('fill', swP > 0.5 ? '#53B896' : '#D9432B');
  document.getElementById('b4_stop').style.opacity = (1.0 - 0.44 * swP).toFixed(3);
  const coreSp = spring(t - 12.12, 15, 0.80);
  document.getElementById('b4_core').style.transform = `scale(${{(0.95 + 0.05 * coreSp).toFixed(4)}})`;
  document.getElementById('b4_core').style.opacity = (0.30 + 0.70 * clamp(coreSp, 0, 1)).toFixed(3);
  revealY(document.getElementById('b4_rule'), t - 12.35, 20);

  // BEAT 5
  const w5 = easeInOutCubic((t - 14.34) / 0.26);
  document.getElementById('beat5').style.clipPath = `inset(0 0 ${{((1 - w5) * 100).toFixed(2)}}% 0)`;
  revealY(document.getElementById('b5_dm'), t - 14.55, 22);
  revealY(document.getElementById('b5_slogan'), t - 14.70, 32);
  const b5_beamP = easeOutCubic((t - 15.05) / 0.78);
  document.getElementById('b5_beamFill').style.width = (b5_beamP * 100).toFixed(1) + '%';
  document.getElementById('b5_dotEnd').style.opacity = b5_beamP > 0.92 ? '1' : '0';
  revealY(document.getElementById('b5_id'), t - 15.25, 26);

  const loopVeil = easeInOutCubic((t - 17.65) / 0.35) * 0.75;
  document.getElementById('loopVeil').style.opacity = loopVeil.toFixed(3);

  return t.toFixed(3);
}};
</script>
</body>
</html>"""


async def run_reel_render(payload: Dict[str, Any], out_dir: Path, base_url: str, fps: int = 30) -> Dict[str, Any]:
    t_start = time.time()
    out_dir.mkdir(parents=True, exist_ok=True)
    job_id = str(payload.get("job_id") or payload.get("ig_row_id") or dt.datetime.now(dt.timezone.utc).strftime("reel_%Y%m%d_%H%M%S"))

    photo_uri, photo_meta = resolve_photo_and_meta(str(payload.get("evidence_photo_url") or ""))
    slide2_mode = "photo" if photo_uri else "metric"
    noise_uri = make_noise_tile_uri()
    html_doc = build_reel_html(payload, photo_uri=photo_uri, photo_meta=photo_meta, noise_uri=noise_uri)

    duration = 18.0
    n_frames = int(round(duration * fps))
    out_mp4 = out_dir / "reel.mp4"
    cover_jpg = out_dir / "reel_cover.jpg"

    exec_path = os.environ.get("CHROME_EXECUTABLE_PATH")
    if not exec_path and Path("/usr/bin/google-chrome").exists():
        exec_path = "/usr/bin/google-chrome"
    launch_kwargs: Dict[str, Any] = {"args": ["--no-sandbox", "--font-render-hinting=none"]}
    if exec_path:
        launch_kwargs["executable_path"] = exec_path

    with tempfile.TemporaryDirectory(prefix="ig_reel_frames_") as tmp:
        fdir = Path(tmp)
        sfx_wav = fdir / "sfx.wav"
        synthesize_editorial_sfx(sfx_wav, duration=duration, sr=48000)

        async with async_playwright() as p:
            browser = await p.chromium.launch(**launch_kwargs)
            page = await browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            await page.set_content(html_doc, wait_until="networkidle")
            await page.evaluate("async () => { await document.fonts.ready; }")
            await page.wait_for_timeout(250)

            for i in range(n_frames):
                t = i / fps
                await page.evaluate("(t) => window.setFrame(t)", t)
                frame_jpg = fdir / f"f_{i:04d}.jpg"
                await page.screenshot(path=str(frame_jpg), type="jpeg", quality=95)
                if i == 0:
                    await page.screenshot(path=str(cover_jpg), type="jpeg", quality=92)
            await browser.close()

        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(fdir / "f_%04d.jpg"),
            "-i", str(sfx_wav),
            "-c:v", "libx264", "-profile:v", "high", "-level", "4.0",
            "-pix_fmt", "yuv420p", "-r", str(fps), "-g", str(fps),
            "-crf", "21", "-maxrate", "2400k", "-bufsize", "4800k", "-preset", "medium",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
            "-shortest", "-movflags", "+faststart", "-use_editlist", "0",
            str(out_mp4),
        ], check=True)

    base = base_url.rstrip("/")
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    manifest = {
        "job_id": job_id,
        "status": "ok",
        "mode": "reel",
        "template_version": "master_v3_reels_v2",
        "duration_sec": duration,
        "fps": fps,
        "slide2_mode": slide2_mode,
        "video_url": f"{base}/reel.mp4",
        "cover_url": f"{base}/reel_cover.jpg",
        "media_urls": [f"{base}/reel.mp4"],
        "media_types": ["VIDEO"],
        "file_size_mb": size_mb,
        "elapsed_sec": round(time.time() - t_start, 1),
        "rendered_at": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--payload", required=True, help="Path to JSON payload file")
    parser.add_argument("--out-dir", required=True, help="Output directory for rendered Reel")
    parser.add_argument("--base-url", default="https://brainrow-lab.github.io/120to78-ig-renderer/jobs/sample_reel", help="Public base URL")
    parser.add_argument("--fps", type=int, default=30, help="Native video FPS (default 30)")
    args = parser.parse_args()

    payload = json.loads(Path(args.payload).read_text(encoding="utf-8"))
    asyncio.run(run_reel_render(payload, Path(args.out_dir), args.base_url, fps=args.fps))


if __name__ == "__main__":
    main()
