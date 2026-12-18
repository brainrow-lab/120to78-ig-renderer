"""Master v3 Option B HTML templates for @120to78_fit Instagram Carousels (1080x1350).

Profile Grid Defenses built into Slide 1:
  1. 0.72s full-contrast Hero Hold (u < 0.16 on 4.5s loop) + thumb_offset=0
  2. Half-strength grain (0.025) on Slide 1 MP4 to avoid IG mosquito noise
  3. Top-right 120px kept clear for Instagram's white carousel stack icon (folio next to brand)
  4. 76px horizontal margins (> 34px 3:4 profile grid crop)
"""

import html
import json
from typing import Any, Dict, Optional
from schematics import build_schematic_svg


FONT_LINKS = """
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>
  @font-face { font-family: 'Paperlogy'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2'); font-weight: 400; }
  @font-face { font-family: 'Paperlogy'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2') format('woff2'); font-weight: 600; }
  @font-face { font-family: 'Paperlogy'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-7Bold.woff2') format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Paperlogy'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2') format('woff2'); font-weight: 800; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1350px; overflow: hidden; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  .kr { word-break: keep-all; overflow-wrap: break-word; }
  .tab { font-variant-numeric: tabular-nums; }
  .grain-light { position: absolute; inset: 0; pointer-events: none; z-index: 40; opacity: 0.036; mix-blend-mode: multiply; }
  .grain-dark  { position: absolute; inset: 0; pointer-events: none; z-index: 40; opacity: 0.05; mix-blend-mode: screen; }
  .grain-dark-mp4 { position: absolute; inset: 0; pointer-events: none; z-index: 40; opacity: 0.025; mix-blend-mode: screen; }
</style>
"""

GRAIN_LIGHT = """<svg class="grain-light" width="1080" height="1350" xmlns="http://www.w3.org/2000/svg"><filter id="pN"><feTurbulence type="fractalNoise" baseFrequency="0.84" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#pN)"/></svg>"""
GRAIN_DARK = """<svg class="grain-dark" width="1080" height="1350" xmlns="http://www.w3.org/2000/svg"><filter id="fN"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#fN)"/></svg>"""
GRAIN_DARK_MP4 = """<svg class="grain-dark-mp4" width="1080" height="1350" xmlns="http://www.w3.org/2000/svg"><filter id="fN"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#fN)"/></svg>"""
ARROW_THIN = """<svg width="40" height="14" viewBox="0 0 40 14" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="7" x2="37" y2="7" stroke="currentColor" stroke-width="1.5"/><path d="M31 1.5L37.5 7L31 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>"""
BOOKMARK_SVG = """<svg width="24" height="28" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2.5H21V25.5L12 19.2L3 25.5V2.5Z" stroke="#4FA387" stroke-width="2.2" stroke-linejoin="miter"/></svg>"""
ICON_X = """<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><line x1="4" y1="4" x2="16" y2="16" stroke="#D9432B" stroke-width="2.2"/><line x1="16" y1="4" x2="4" y2="16" stroke="#D9432B" stroke-width="2.2"/></svg>"""
ICON_DOT = """<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="6" fill="#1C6B54"/></svg>"""
ICON_TARGET = """<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" stroke="#131416" stroke-width="1.8"/><circle cx="10" cy="10" r="2.8" fill="#131416"/></svg>"""
RADIO_RING_RED = """<svg width="34" height="34" viewBox="0 0 34 34" fill="none"><circle cx="17" cy="17" r="15" stroke="#D9432B" stroke-width="2"/><circle cx="17" cy="17" r="4.5" fill="#D9432B" fill-opacity="0.3"/></svg>"""
RADIO_RING_GRN = """<svg width="34" height="34" viewBox="0 0 34 34" fill="none"><circle cx="17" cy="17" r="15" stroke="#1C6B54" stroke-width="2"/><circle cx="17" cy="17" r="6.5" fill="#1C6B54"/></svg>"""


def esc(v: Any, default: str = "") -> str:
    s = str(v).strip() if v is not None else ""
    return html.escape(s if s else default)


def wrap_doc(body: str, script: str = "") -> str:
    sc = f"<script>{script}</script>" if script else ""
    return f"<!DOCTYPE html><html lang='ko'><head><meta charset='UTF-8'>{FONT_LINKS}</head><body>{body}{sc}</body></html>"


def fit_headline_size(line1: str, line2: str, base: int = 90) -> int:
    longest = max(len(line1), len(line2))
    if longest <= 13:
        return base
    if longest <= 16:
        return max(74, base - 10)
    if longest <= 19:
        return max(66, base - 18)
    return 60


def total_slides_label(data: Dict[str, Any]) -> str:
    raw = data.get("include_back_cover", True)
    inc = raw if isinstance(raw, bool) else str(raw).strip().lower() not in ("false", "0", "no", "off")
    return "07" if inc else "06"


# ==============================================================================
# SLIDE 1: MEANING-FIRST HERO COVER (Static JPG or Option B Motion MP4)
# ==============================================================================
def render_slide1_html(data: Dict[str, Any], is_motion: bool = True) -> str:
    s1 = data.get("slide1", {})
    issue_num = esc(data.get("issue_number", "01"), "01")
    pillar = esc(data.get("pillar", "안전운동"), "안전운동")
    body_part = esc(data.get("body_part", "무릎"), "무릎")

    eyebrow_en = esc(s1.get("eyebrow_en"), "Weight-Adjusted Exercise Guide")
    note_tag = esc(s1.get("note_tag"), "PT 9Y NOTE")
    line1_raw = str(s1.get("headline_line1") or "100kg 때 하던 운동,").strip()
    line2_raw = str(s1.get("headline_line2") or "80kg 땐 달라야 해요.").strip()
    h1_size = fit_headline_size(line1_raw, line2_raw, 90)

    sub1 = esc(s1.get("subcopy_line1"), "체중이 바뀌었는데 운동을 그대로 두면 관절이 먼저 무너져요.")
    sub2_prefix_raw = esc(s1.get("subcopy_line2_prefix"), "직접 42kg 빼며 정리한")
    sub2_prefix = f"{sub2_prefix_raw} " if sub2_prefix_raw else ""
    sub2_bold = esc(s1.get("subcopy_line2_bold"), "체중 구간별 안전 운동 기준.")

    left_lbl = esc(s1.get("strip_left"), "100KG+ · WALK ONLY")
    mid_lbl = esc(s1.get("strip_center"), "PROTOCOL SHIFT")
    right_lbl = esc(s1.get("strip_right"), "80KG · STRENGTH")

    grain = GRAIN_DARK_MP4 if is_motion else GRAIN_DARK

    # Profile Grid Defense #3: Issue folio sits next to brand on the left, leaving top-right 120px clear for IG's carousel stack icon!
    body = f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#111214;color:#F4F2EC;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;inset:0;background:radial-gradient(circle at 20% 22%, rgba(79,163,135,0.065) 0%, transparent 56%);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(244,242,236,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(244,242,236,0.06);pointer-events:none;"></div>
      {grain}

      <!-- Running Folio (Top-right clear of IG carousel stack icon!) -->
      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1px solid rgba(244,242,236,0.16);">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#4FA387;display:inline-block;"></span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:32px;letter-spacing:0.08em;">120TO78 LAB</span>
          <span style="color:rgba(244,242,236,0.25);font-size:20px;margin:0 4px;">/</span>
          <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:17px;letter-spacing:0.12em;color:#8E8D88;">ISSUE {issue_num} · {pillar} · {body_part}</span>
        </div>
        <span></span>
      </div>

      <!-- Prime Meaning-First Hero (Safe inside both 3:4 grid & 1:1 crop!) -->
      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:56px;padding:18px 0;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-family:'Instrument Serif',serif;font-style:italic;font-size:38px;color:#8FBAA9;">{eyebrow_en}</span>
          <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:16px;color:#787873;letter-spacing:0.12em;">{note_tag}</span>
        </div>

        <div>
          <h1 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:{h1_size}px;line-height:1.22;letter-spacing:-0.03em;">
            <div id="line1" style="color:#F4F2EC;">{esc(line1_raw)}</div>
            <div id="line2" style="color:#4FA387;margin-top:10px;">{esc(line2_raw)}</div>
          </h1>
          <p style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:32px;line-height:1.6;letter-spacing:-0.015em;color:#A8A7A1;margin-top:40px;max-width:860px;">
            {sub1}<br/>
            {sub2_prefix}<strong style="color:#F4F2EC;font-weight:600;">{sub2_bold}</strong>
          </p>
        </div>

        <!-- Compact Supporting Calibration Strip -->
        <div style="padding-top:34px;border-top:1px solid rgba(244,242,236,0.16);display:flex;flex-direction:column;gap:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;font-family:'IBM Plex Mono',monospace;font-size:15px;letter-spacing:0.12em;">
            <span id="lblLeft" style="color:#D9432B;font-weight:600;">■ {left_lbl}</span>
            <span style="color:#787873;">{mid_lbl}</span>
            <span id="lblRight" style="color:#4FA387;font-weight:600;">{right_lbl} ■</span>
          </div>
          <svg viewBox="0 0 928 28" width="100%" style="display:block;overflow:visible;">
            <line x1="0" y1="14" x2="928" y2="14" stroke="rgba(244,242,236,0.18)" stroke-width="1"/>
            <defs>
              <linearGradient id="miniGrad" x1="220" y1="0" x2="708" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#D9432B"/><stop offset="100%" stop-color="#4FA387"/>
              </linearGradient>
            </defs>
            <line id="miniBeam" x1="220" y1="14" x2="708" y2="14" stroke="url(#miniGrad)" stroke-width="3"/>
            <circle cx="220" cy="14" r="6" fill="#D9432B"/>
            <circle id="dotRight" cx="708" cy="14" r="6" fill="#4FA387"/>
            <circle id="ringRight" cx="708" cy="14" r="12" fill="none" stroke="rgba(79,163,135,0.45)" stroke-width="1.5"/>
            <circle id="pulseRight" cx="708" cy="14" r="12" fill="none" stroke="#4FA387" stroke-width="1.8" stroke-opacity="0"/>
            <line x1="0" y1="6" x2="0" y2="22" stroke="rgba(244,242,236,0.3)" stroke-width="1.5"/>
            <line x1="464" y1="7" x2="464" y2="21" stroke="rgba(244,242,236,0.3)" stroke-width="1"/>
            <line x1="928" y1="6" x2="928" y2="22" stroke="rgba(244,242,236,0.3)" stroke-width="1.5"/>
          </svg>
        </div>
      </div>

      <!-- Colophon (100% STILL — zero decorative SWIPE wiggle!) -->
      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(244,242,236,0.16);">
        <span style="font-family:'IBM Plex Mono',monospace;font-size:18px;color:#F4F2EC;">@120to78_fit <span style="color:#787873;margin-left:12px;">9년 차 물리치료사 · 트레이너</span></span>
        <span style="display:flex;align-items:center;gap:12px;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.14em;color:#4FA387;">SWIPE {ARROW_THIN}</span>
      </div>
    </div>
    """

    # Profile Grid Defense #1: 0.72s (u < 0.16 on 4.5s loop) 100% crisp Hero Hold!
    script = """
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function easeOutCubic(x) { return 1 - Math.pow(1 - clamp(x, 0, 1), 3); }
    function easeInOutCubic(x) { const t = clamp(x, 0, 1); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }

    window.setFrame = function(u) {
      const l1    = document.getElementById('line1');
      const l2    = document.getElementById('line2');
      const lblL  = document.getElementById('lblLeft');
      const lblR  = document.getElementById('lblRight');
      const beam  = document.getElementById('miniBeam');
      const dotR  = document.getElementById('dotRight');
      const ringR = document.getElementById('ringRight');
      const plsR  = document.getElementById('pulseRight');

      let op1 = 1.0, op2 = 1.0, y2 = 0;
      let opL = 1.0, opR = 1.0, bx2 = 708, dotROp = 1.0, ringROp = 1.0;
      let pulseR = 12, pulseOp = 0;

      if (u < 0.16) {
        // 0.00s..0.72s: 100% razor-sharp Hero Hold for Instagram Profile Grid thumbnail safety!
      } else if (u < 0.26) {
        // 0.72s..1.17s: Beat 1 — Premise line focus
        const p = easeOutCubic((u - 0.16) / 0.10);
        op1 = 1.0;
        op2 = 1.0 - 0.74 * p;
        y2  = 8 * p;
        opL = 1.0;
        opR = 1.0 - 0.65 * p;
        bx2 = 708 - 488 * p;
        dotROp = 1.0 - 0.65 * p;
        ringROp = 1.0 - 0.85 * p;
      } else if (u < 0.48) {
        // 1.17s..2.16s: Beat 2 — Calibration shift + Key Reversal snap
        const p = easeInOutCubic((u - 0.26) / 0.22);
        bx2 = 220 + 488 * p;
        op1 = 1.0 - 0.46 * p;
        opL = 1.0 - 0.45 * p;
        const rev = easeOutCubic(clamp((p - 0.35) / 0.65, 0, 1));
        op2 = 0.26 + 0.74 * rev;
        y2  = 8 * (1 - rev);
        opR = 0.35 + 0.65 * rev;
        dotROp = 0.35 + 0.65 * rev;
        ringROp = 0.15 + 0.85 * rev;
        if (p > 0.72) {
          const q = (p - 0.72) / 0.28;
          pulseR = 12 + 16 * q;
          pulseOp = 0.85 * (1 - q);
        }
      } else if (u < 0.90) {
        // 2.16s..4.05s: Beat 3 — Calm 1.9s reading hold
        op1 = 0.54;
        op2 = 1.0;
        y2  = 0;
        opL = 0.55;
        opR = 1.0;
        bx2 = 708;
      } else {
        // 4.05s..4.50s: Seamless return to crisp Hero Hold
        const p = easeInOutCubic((u - 0.90) / 0.10);
        op1 = 0.54 + 0.46 * p;
        op2 = 1.0;
        opL = 0.55 + 0.45 * p;
        opR = 1.0;
        bx2 = 708;
      }

      l1.style.opacity = op1.toFixed(3);
      l2.style.opacity = op2.toFixed(3);
      l2.style.transform = `translateY(${y2.toFixed(1)}px)`;
      lblL.style.opacity = opL.toFixed(3);
      lblR.style.opacity = opR.toFixed(3);
      beam.setAttribute('x2', bx2.toFixed(1));
      dotR.setAttribute('opacity', dotROp.toFixed(3));
      ringR.setAttribute('opacity', ringROp.toFixed(3));
      plsR.setAttribute('r', pulseR.toFixed(1));
      plsR.setAttribute('stroke-opacity', pulseOp.toFixed(3));
      return [op1.toFixed(3), op2.toFixed(3), y2.toFixed(1), opL.toFixed(3), opR.toFixed(3), bx2.toFixed(1), dotROp.toFixed(3), ringROp.toFixed(3), pulseR.toFixed(1), pulseOp.toFixed(3)].join('|');
    };
    """ if is_motion else ""

    return wrap_doc(body, script)


# ==============================================================================
# SLIDE 2: AUTO-BRANCHING EVIDENCE (2A Real Photo vs 2B Clinical Metric Contrast)
# ==============================================================================
def render_slide2_html(data: Dict[str, Any], photo_data_uri: Optional[str] = None, photo_meta: Optional[Dict[str, Any]] = None) -> str:
    s2 = data.get("slide2", {})
    meta = photo_meta or {}
    key_point = esc(s2.get("key_point"), "체중 구간에 맞지 않는 운동이 무릎을 먼저 망가뜨려요.")
    pillar = esc(data.get("pillar", "안전운동"), "안전운동")

    if photo_data_uri:
        # TYPE 2A: Honest Scene Photo ("scene") vs Real Personal Proof ("proof")
        photo_url = str(data.get("evidence_photo_url") or "")
        inferred_mode = str(meta.get("photo_mode") or "").strip().lower()
        if not inferred_mode:
            if "scene_" in photo_url:
                inferred_mode = "scene"
            elif "real_scale_120to78" in photo_url:
                inferred_mode = "proof"
            else:
                inferred_mode = "proof"
        photo_mode = str(s2.get("photo_mode") or data.get("photo_mode") or inferred_mode).strip().lower()
        is_scene = (photo_mode == "scene")

        default_eyebrow = "Field Context" if is_scene else "Personal Clinical Record"
        default_fig_cap = str(meta.get("fig_caption_default") or ("FIG. 01 — FIELD CONTEXT SCENE" if is_scene else "FIG. 01 — REAL FIELD RECORD"))
        default_fig_meta = str(meta.get("fig_meta_default") or (pillar if is_scene else "120.0 → 78.0 KG (5Y MAINTAINED)"))

        eyebrow = esc(s2.get("eyebrow_en"), default_eyebrow)
        h2_l1 = esc(s2.get("headline_line1"), "120에서 78까지 직접 빼며")
        h2_l2 = esc(s2.get("headline_line2") or (str(s2.get("headline_accent") or "") + str(s2.get("headline_line2_tail") or "")), "무릎으로 먼저 배운 기준이에요.")
        fig_cap = esc(s2.get("fig_caption"), default_fig_cap)
        fig_meta = esc(s2.get("fig_meta"), default_fig_meta)
        body1 = esc(s2.get("body_line1") or s2.get("body_summary"), "체중이 무거울 때 무작정 뛰다가 앞무릎이 먼저 신호를 줬거든요.")
        body2 = esc(s2.get("body_line2"), "")

        # Badges: NEVER show fake BEFORE/AFTER badges on scene photos or unbadged custom photos!
        raw_b_left = str(s2.get("photo_badge_left") or "").strip()
        raw_b_right = str(s2.get("photo_badge_right") or "").strip()
        if not is_scene and "real_scale_120to78" in photo_url and "photo_badge_left" not in s2 and "photo_badge_right" not in s2:
            raw_b_left = "BEFORE · 120.0"
            raw_b_right = "NOW · 78.0 (5Y)"
        b_left = "" if is_scene else html.escape(raw_b_left)
        b_right = "" if is_scene else html.escape(raw_b_right)

        folio_label = f"FIELD SCENE // {pillar}" if is_scene else "FIELD EVIDENCE // REAL CASE"
        obj_pos = esc(s2.get("photo_position") or meta.get("object_position"), "center center")
        img_contrast = "1.04" if is_scene else "1.06"
        h2_size = 54 if max(len(str(s2.get("headline_line1") or "")), len(str(s2.get("headline_line2") or ""))) >= 14 else 56

        left_badge_html = f'<div style="position:absolute;top:14px;left:18px;font-family:\'IBM Plex Mono\',monospace;font-size:15px;color:rgba(244,242,236,0.75);background:rgba(17,18,20,0.72);padding:4px 10px;">{b_left}</div>' if b_left else ""
        right_badge_html = f'<div style="position:absolute;top:14px;right:18px;font-family:\'IBM Plex Mono\',monospace;font-size:15px;font-weight:600;color:#4FA387;background:rgba(17,18,20,0.82);padding:4px 10px;">{b_right}</div>' if b_right else ""
        body2_html = f'<br/><span style="color:#5A5955;font-weight:400;">{body2}</span>' if body2 else ""

        return wrap_doc(f"""
        <div class="kr" style="position:relative;width:1080px;height:1350px;background:#EBE9E3;color:#131416;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
          <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
          {GRAIN_LIGHT}

          <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1.5px solid #131416;">
            <div style="display:flex;align-items:center;gap:14px;">
              <span style="width:9px;height:9px;background:#1C6B54;display:inline-block;"></span>
              <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;">{folio_label}</span>
            </div>
            <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">02 / {total_slides_label(data)}</span>
          </div>

          <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:38px;padding:12px 0;">
            <div>
              <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:34px;color:#1C6B54;margin-bottom:10px;">{eyebrow}</div>
              <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:{h2_size}px;line-height:1.24;letter-spacing:-0.03em;color:#131416;">
                {h2_l1}<br/><span style="color:#1C6B54;">{h2_l2}</span>
              </h2>
            </div>

            <div style="border-top:1.5px solid #131416;border-bottom:1.5px solid #131416;padding:18px 0;">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;font-family:'IBM Plex Mono',monospace;font-size:15px;">
                <span style="color:#5A5955;">{fig_cap}</span>
                <span class="tab" style="color:#1C6B54;font-weight:600;">{fig_meta}</span>
              </div>
              <div style="width:100%;height:420px;overflow:hidden;background:#0C0D0E;position:relative;">
                <img src="{photo_data_uri}" style="width:100%;height:100%;object-fit:cover;object-position:{obj_pos};filter:contrast({img_contrast});display:block;" />
                {left_badge_html}
                {right_badge_html}
              </div>
            </div>

            <p style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:28px;line-height:1.62;letter-spacing:-0.015em;color:#2E3033;">
              {body1}{body2_html}
            </p>

            <div style="background:#111214;color:#F4F2EC;padding:24px 30px;display:flex;align-items:center;gap:16px;">
              <span style="width:9px;height:9px;background:#4FA387;display:inline-block;flex-shrink:0;"></span>
              <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#4FA387;flex-shrink:0;">KEY POINT</span>
              <span style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:26px;">{key_point}</span>
            </div>
          </div>

          <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(19,20,22,0.2);">
            <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:18px;">@120to78_fit</span>
          </div>
        </div>
        """)

    # TYPE 2B: Automatic No-Photo Clinical Metric Contrast Edition
    eyebrow = esc(s2.get("eyebrow_en"), "Field Observation")
    h2_l1 = esc(s2.get("headline_line1"), "체중이 무거울 땐 뛰는 것보다")
    h2_accent = esc(s2.get("headline_accent"), "평지·경사 걷기")
    h2_tail = esc(s2.get("headline_line2_tail"), "가 훨씬 안전해요.")
    # Fallback if headline_accent wasn't split
    if not s2.get("headline_accent") and s2.get("headline_line2"):
        h2_line2_html = f'<span style="color:#1C6B54;">{esc(s2.get("headline_line2"))}</span>'
    else:
        h2_line2_html = f'<span style="color:#1C6B54;">{h2_accent}</span>{h2_tail}'

    m_left = s2.get("metric_left", {})
    m_right = s2.get("metric_right", {})
    l_tag = esc(m_left.get("tag"), "01 · OVERLOAD RISK")
    l_val = esc(m_left.get("value"), "5.0")
    l_unit = esc(m_left.get("unit"), "×")
    l_title = esc(m_left.get("title"), "뛰는 순간 앞무릎 착지 하중")
    l_desc = esc(m_left.get("desc"), "살 빼려다 관절이 먼저 버티지 못해요")

    r_tag = esc(m_right.get("tag"), "02 · SAFE SHIFT")
    r_val = esc(m_right.get("value"), "≤2.2")
    r_unit = esc(m_right.get("unit"), "×")
    r_title = esc(m_right.get("title"), "평지·경사 걷기 안전 하중")
    r_desc = esc(m_right.get("desc"), "감량 후엔 근력 50분으로 반드시 전환")

    body_text = esc(s2.get("body_summary") or s2.get("body_line1"), "병원에서 무릎이 아파 오시는 분들 대부분이 체중 구간에 안 맞는 운동부터 시작하셨어요.")

    return wrap_doc(f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#EBE9E3;color:#131416;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      {GRAIN_LIGHT}

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#D9432B;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;">CLINICAL STORY // 01</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">02 / {total_slides_label(data)}</span>
      </div>

      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px;padding:12px 0;">
        <div>
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:36px;color:#1C6B54;margin-bottom:12px;">{eyebrow}</div>
          <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:60px;line-height:1.24;letter-spacing:-0.03em;color:#131416;">
            {h2_l1}<br/>{h2_line2_html}
          </h2>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;border-top:2px solid #131416;border-bottom:2px solid #131416;">
          <div style="padding:34px 36px 34px 0;border-right:1px solid rgba(19,20,22,0.18);">
            <div style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#D9432B;letter-spacing:0.12em;">{l_tag}</div>
            <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:90px;line-height:0.92;color:#D9432B;margin:14px 0 12px;">{l_val}<span style="font-size:46px;">{l_unit}</span></div>
            <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:27px;color:#131416;">{l_title}</div>
            <div style="font-family:'Pretendard',sans-serif;font-size:22px;color:#5A5955;margin-top:8px;line-height:1.5;">{l_desc}</div>
          </div>

          <div style="padding:34px 0 34px 36px;background:rgba(28,107,84,0.045);">
            <div style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#1C6B54;letter-spacing:0.12em;">{r_tag}</div>
            <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:90px;line-height:0.92;color:#1C6B54;margin:14px 0 12px;">{r_val}<span style="font-size:46px;">{r_unit}</span></div>
            <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:27px;color:#131416;">{r_title}</div>
            <div style="font-family:'Pretendard',sans-serif;font-size:22px;color:#5A5955;margin-top:8px;line-height:1.5;">{r_desc}</div>
          </div>
        </div>

        <p style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:29px;line-height:1.65;letter-spacing:-0.015em;color:#3E4043;">
          {body_text}
        </p>

        <div style="background:#111214;color:#F4F2EC;padding:26px 32px;display:flex;align-items:center;gap:16px;">
          <span style="width:9px;height:9px;background:#4FA387;display:inline-block;flex-shrink:0;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#4FA387;flex-shrink:0;">KEY POINT</span>
          <span style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:27px;">{key_point}</span>
        </div>
      </div>

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:18px;">@120to78_fit</span>
      </div>
    </div>
    """)


# ==============================================================================
# SLIDE 3: BIOMECHANICS SAFE-ZONE BREACH MOTION (MP4)
# ==============================================================================
def render_slide3_html(data: Dict[str, Any]) -> str:
    s3 = data.get("slide3", {})
    body_part = str(data.get("body_part") or "무릎")
    pillar = str(data.get("pillar") or "안전운동")

    folio_tag = esc(s3.get("folio_tag"), f"BIOMECHANICS // {body_part}")
    eyebrow = esc(s3.get("eyebrow_en"), "Patellofemoral Compression")
    h2_l1 = esc(s3.get("headline_line1"), "뛸 때 앞무릎에")
    h2_l2 = esc(s3.get("headline_line2"), "충격이 꽂히는 이유")
    body1 = esc(s3.get("body_line1"), "무릎 뚜껑뼈와 허벅지 뼈가 맞닿는 관절이에요.")
    body2 = esc(s3.get("body_line2"), "체중이 무거울수록 착지 충격이 배수로 꽂혀요.")

    fig_title = esc(s3.get("chart_title"), "FIG. 03 — JOINT LOAD BY MOVEMENT")
    unit = str(s3.get("unit") or "×")
    unit_suffix = str(s3.get("readout_suffix") or " BW")
    decimals = int(s3.get("decimals", 1))
    safe_thresh = float(s3.get("safe_threshold", 2.2))

    default_bars = [
        {"label": "평지 걷기", "sub": "100KG+ SAFE", "value": 1.5},
        {"label": "경사 걷기", "sub": "INCLINE CARDIO", "value": 2.2},
        {"label": "러닝 · 점핑 · 버피", "sub": "OVERLOAD · PAUSE", "value": 5.0},
    ]
    bars = s3.get("bars") if isinstance(s3.get("bars"), list) and len(s3.get("bars")) >= 3 else default_bars
    b0, b1, b2 = bars[0], bars[1], bars[2]
    v0 = float(b0.get("value", 1.5))
    v1 = float(b1.get("value", 2.2))
    v2 = float(b2.get("value", 5.0))
    max_val = max(float(s3.get("max_value", 0) or 0), v0, v1, v2, safe_thresh * 1.35, 1.0)

    def fmt_v(val: float) -> str:
        return f"{val:.{decimals}f}{unit}" if decimals > 0 else f"{int(round(val))}{unit}"

    # Map values linearly to 0..750px chart width
    px_per_unit = 750.0 / max_val
    w0 = max(24.0, min(750.0, v0 * px_per_unit))
    w1 = max(24.0, min(750.0, v1 * px_per_unit))
    w_safe = max(60.0, min(580.0, safe_thresh * px_per_unit))
    start_val = min(safe_thresh, v2)

    safe_label = esc(s3.get("safe_zone_label"), f"SAFE ZONE ≤ {fmt_v(safe_thresh)}{unit_suffix}")
    schematic_svg = build_schematic_svg(
        body_part=body_part,
        pillar=pillar,
        peak_label=f"{fmt_v(v2)}{unit_suffix}",
        vector_label=str(s3.get("vector_label") or "IMPACT VECTOR"),
    )

    # Dynamic collision-free X-axis ticks (always include 0, safe_thresh, max_val + 2 clean intermediates)
    tick_specs = [
        (0.0, f"0{unit}", "start", "#6F6E69", "400"),
        (safe_thresh, fmt_v(safe_thresh), "middle", "#1C6B54", "600"),
        (max_val, fmt_v(max_val), "middle", "#D9432B", "600"),
    ]
    for frac in [0.25, 0.5, 0.75]:
        cand = max_val * frac
        if abs(cand - safe_thresh) * px_per_unit > 68 and cand * px_per_unit > 64 and (max_val - cand) * px_per_unit > 64:
            lbl = f"{int(round(cand))}{unit}" if abs(cand - round(cand)) < 0.15 else fmt_v(cand)
            tick_specs.append((cand, lbl, "middle", "#6F6E69", "400"))

    grid_lines = []
    tick_texts = []
    for val_t, txt_t, anchor, color_t, weight_t in sorted(tick_specs, key=lambda x: x[0]):
        xt = val_t * px_per_unit
        if val_t > 0 and abs(val_t - safe_thresh) > 1e-6:
            grid_lines.append(f'<line x1="{xt:.1f}" y1="0" x2="{xt:.1f}" y2="340" stroke="rgba(19,20,22,0.08)" stroke-width="1"/>')
        x_draw = 4.0 if val_t == 0 else xt
        tick_texts.append(f'<text x="{x_draw:.1f}" y="372" text-anchor="{anchor}" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="{weight_t}" fill="{color_t}">{esc(txt_t)}</text>')

    # Sub-label x positions (avoid overlap with Korean bar title)
    sub0_x = max(138, 20 + len(str(b0.get("label", ""))) * 24)
    sub1_x = max(138, 20 + len(str(b1.get("label", ""))) * 24)

    body = f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#EBE9E3;color:#131416;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      {GRAIN_LIGHT}

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#1C6B54;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;">{folio_tag}</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">03 / {total_slides_label(data)}</span>
      </div>

      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:54px;padding:12px 0;">
        <div style="display:grid;grid-template-columns:1fr 336px;gap:32px;align-items:center;">
          <div>
            <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:34px;color:#1C6B54;margin-bottom:14px;">{eyebrow}</div>
            <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:58px;line-height:1.22;letter-spacing:-0.03em;color:#131416;">
              {h2_l1}<br/>{h2_l2}
            </h2>
            <p style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:28px;line-height:1.68;letter-spacing:-0.015em;color:#4E4D49;margin-top:26px;">
              {body1}<br/>{body2}
            </p>
          </div>
          <div style="border-left:1px solid rgba(19,20,22,0.14);padding-left:20px;">
            {schematic_svg}
          </div>
        </div>

        <div style="padding-top:34px;border-top:1.5px solid #131416;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:30px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;color:#5A5955;">{fig_title}</span>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;color:#1C6B54;font-weight:600;">{safe_label}</span>
          </div>

          <svg viewBox="0 0 928 386" width="100%" style="display:block;overflow:visible;">
            <rect x="0" y="0" width="{w_safe:.1f}" height="340" fill="rgba(28,107,84,0.085)"/>
            <line id="safeLine" x1="{w_safe:.1f}" y1="0" x2="{w_safe:.1f}" y2="340" stroke="rgba(28,107,84,0.55)" stroke-width="1.5" stroke-dasharray="4 4"/>
            <line x1="0" y1="0" x2="0" y2="340" stroke="rgba(19,20,22,0.32)" stroke-width="1.5"/>
            {"".join(grid_lines)}

            <!-- Calm Safe Bar 1 -->
            <text x="16" y="34" font-family="Paperlogy, Pretendard, sans-serif" font-size="25" font-weight="600" fill="#131416">{esc(b0.get("label"))}</text>
            <text x="{sub0_x}" y="34" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600" fill="#1C6B54">{esc(b0.get("sub"))}</text>
            <rect x="0" y="50" width="{w0:.1f}" height="34" fill="#1C6B54"/>
            <text x="928" y="79" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="48" font-weight="800" fill="#1C6B54">{esc(fmt_v(v0))}</text>

            <!-- Calm Safe Bar 2 -->
            <text x="16" y="146" font-family="Paperlogy, Pretendard, sans-serif" font-size="25" font-weight="600" fill="#131416">{esc(b1.get("label"))}</text>
            <text x="{sub1_x}" y="146" font-family="IBM Plex Mono, monospace" font-size="16" fill="#5A5955">{esc(b1.get("sub"))}</text>
            <rect x="0" y="162" width="{w1:.1f}" height="34" fill="#5A5955"/>
            <text x="928" y="191" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="48" font-weight="800" fill="#4E4D49">{esc(fmt_v(v1))}</text>

            <!-- ONLY the OVERLOAD bar breaches the safe zone! -->
            <text x="16" y="258" font-family="Paperlogy, Pretendard, sans-serif" font-size="26" font-weight="700" fill="#D9432B">{esc(b2.get("label"))}</text>
            <text id="ovTag" x="750" y="258" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600" fill="#D9432B">{esc(b2.get("sub"))}</text>
            <rect id="barDanger" x="0" y="274" width="{(v2 * px_per_unit):.1f}" height="38" fill="#D9432B"/>
            <text id="valDanger" x="928" y="307" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="56" font-weight="800" fill="#D9432B">{esc(fmt_v(v2))}</text>

            <line x1="0" y1="340" x2="750" y2="340" stroke="rgba(19,20,22,0.28)" stroke-width="1"/>
            {"".join(tick_texts)}
          </svg>
        </div>
      </div>

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:18px;">@120to78_fit</span>
      </div>
    </div>
    """

    cfg_js = json.dumps({
        "startVal": start_val,
        "peakVal": v2,
        "pxPerUnit": px_per_unit,
        "decimals": decimals,
        "unit": unit,
        "suffix": unit_suffix,
    }, ensure_ascii=False)

    script = f"""
    const CFG = {cfg_js};
    function clamp(v, a, b) {{ return Math.max(a, Math.min(b, v)); }}
    function easeOutExpo(x) {{ const t = clamp(x,0,1); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }}
    function easeInOutCubic(x) {{ const t = clamp(x,0,1); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }}
    function fmtNum(v) {{ return CFG.decimals > 0 ? v.toFixed(CFG.decimals) : String(Math.round(v)); }}

    window.setFrame = function(u) {{
      const bar = document.getElementById('barDanger');
      const val = document.getElementById('valDanger');
      const bw  = document.getElementById('bwReadout');
      const ov  = document.getElementById('ovTag');
      const arr = document.getElementById('forceArrow');
      const pat = document.getElementById('patella');
      const rng = document.getElementById('patellaRing');

      let cur = CFG.peakVal;
      let arrowOffset = 0, patOp = 0.20, ringR = 16, ringOp = 0, ovOp = 1;

      if (u < 0.14) {{
        cur = CFG.startVal;
        ovOp = 0.0;
        arrowOffset = 22;
        patOp = 0.08;
      }} else if (u < 0.42) {{
        const p = easeOutExpo((u - 0.14) / 0.28);
        cur = CFG.startVal + (CFG.peakVal - CFG.startVal) * p;
        ovOp = clamp((p - 0.45) / 0.4, 0, 1);
        arrowOffset = 22 * (1 - p);
        patOp = 0.08 + 0.44 * p;
        if (p > 0.65) {{
          const q = (p - 0.65) / 0.35;
          ringR = 16 + 24 * q;
          ringOp = 0.85 * (1 - q);
        }}
      }} else if (u < 0.88) {{
        cur = CFG.peakVal;
        ovOp = 1.0;
        arrowOffset = 0;
        patOp = 0.24;
      }} else {{
        const p = easeInOutCubic((u - 0.88) / 0.12);
        cur = CFG.peakVal - (CFG.peakVal - CFG.startVal) * p;
        ovOp = 1.0 - p;
        arrowOffset = 22 * p;
        patOp = 0.24 - 0.16 * p;
      }}

      bar.setAttribute('width', (cur * CFG.pxPerUnit).toFixed(1));
      val.textContent = fmtNum(cur) + CFG.unit;
      bw.textContent  = fmtNum(cur) + CFG.unit + CFG.suffix;
      ov.style.opacity = ovOp.toFixed(3);
      arr.setAttribute('transform', `translate(${{arrowOffset.toFixed(1)}}, ${{(-arrowOffset * 0.2).toFixed(1)}})`);
      pat.setAttribute('fill-opacity', patOp.toFixed(3));
      rng.setAttribute('r', ringR.toFixed(1));
      rng.setAttribute('stroke-opacity', ringOp.toFixed(3));
      return [cur.toFixed(3), ovOp.toFixed(3), arrowOffset.toFixed(1), patOp.toFixed(3), ringR.toFixed(1), ringOp.toFixed(3)].join('|');
    }};
    """
    return wrap_doc(body, script)


# ==============================================================================
# SLIDE 4: OPTION C UPGRADED 1:1 PRESCRIPTION MATRIX
# ==============================================================================
def render_slide4_html(data: Dict[str, Any]) -> str:
    s4 = data.get("slide4", {})
    folio = esc(s4.get("folio_tag"), "PRESCRIPTION MATRIX // STEP SHIFT")
    eyebrow = esc(s4.get("eyebrow_en"), "Clinical Exercise Prescription")
    h2_l1 = esc(s4.get("headline_line1"), "체중이 바뀌면")
    h2_l2 = esc(s4.get("headline_line2"), "운동 기준도 바뀌어요")

    l_stage = esc(s4.get("left_stage"), "100+ KG")
    l_tag = esc(s4.get("left_stage_sub"), "PROTECT")
    r_stage = esc(s4.get("right_stage"), "80 KG")
    r_tag = esc(s4.get("right_stage_sub"), "SHIFT")

    stop_row = s4.get("row_stop", {})
    core_row = s4.get("row_core", {})
    goal_row = s4.get("row_goal", {})
    stop_rule = esc(s4.get("stop_rule"), "관절이 찝히거나 찌릿하면 구간 상관없이 즉시 멈추셔야 해요.")

    return wrap_doc(f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#EBE9E3;color:#131416;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      {GRAIN_LIGHT}

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#1C6B54;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;">{folio}</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">04 / {total_slides_label(data)}</span>
      </div>

      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px;padding:12px 0;">
        <div>
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:34px;color:#1C6B54;margin-bottom:10px;">{eyebrow}</div>
          <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:62px;line-height:1.2;letter-spacing:-0.03em;color:#131416;">
            {h2_l1}<br/>{h2_l2}
          </h2>
        </div>

        <div style="border-top:2px solid #131416;border-bottom:2px solid #131416;">
          <div style="display:grid;grid-template-columns:132px 1fr 48px 1fr;padding:24px 0;border-bottom:1px solid rgba(19,20,22,0.22);align-items:end;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;color:#6E6D68;">STAGE</span>
            <div>
              <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:50px;line-height:0.9;color:#D9432B;">{l_stage}</span>
              <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;color:#6E6D68;margin-left:10px;">{l_tag}</span>
            </div>
            <span></span>
            <div>
              <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:50px;line-height:0.9;color:#1C6B54;">{r_stage}</span>
              <span style="font-family:'IBM Plex Mono',monospace;font-size:14px;color:#1C6B54;margin-left:10px;">{r_tag}</span>
            </div>
          </div>

          <!-- Row 01: STOP -->
          <div style="display:grid;grid-template-columns:132px 1fr 48px 1fr;padding:30px 0;border-bottom:1px solid rgba(19,20,22,0.14);align-items:center;">
            <div style="display:flex;align-items:center;gap:10px;">{ICON_X}<span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#D9432B;">금지</span></div>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:29px;color:#D9432B;line-height:1.3;">{esc(stop_row.get("left_title"), "러닝·점핑·버피 중단")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:20px;color:#5A5955;margin-top:6px;">{esc(stop_row.get("left_sub"), "관절 충격 5배 차단")}</div>
            </div>
            <div style="text-align:center;font-family:'IBM Plex Mono',monospace;font-size:22px;color:#8D8B84;">→</div>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:29px;color:#131416;line-height:1.3;">{esc(stop_row.get("right_title"), "유산소만 반복 금지")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:20px;color:#5A5955;margin-top:6px;">{esc(stop_row.get("right_sub"), "근손실·대사 저하 주의")}</div>
            </div>
          </div>

          <!-- Row 02: CORE (Golden Action Spotlight) -->
          <div style="display:grid;grid-template-columns:132px 1fr 48px 1fr;padding:22px 0;border-bottom:1px solid rgba(19,20,22,0.14);align-items:center;">
            <div style="display:flex;align-items:center;gap:10px;">{ICON_DOT}<span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#1C6B54;">핵심</span></div>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:29px;color:#131416;line-height:1.3;">{esc(core_row.get("left_title"), "평지·경사 걷기 집중")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:20px;color:#5A5955;margin-top:6px;">{esc(core_row.get("left_sub"), "안전 하중 2.2배 이하")}</div>
            </div>
            <div style="text-align:center;font-family:'IBM Plex Mono',monospace;font-size:24px;color:#1C6B54;font-weight:600;">→</div>
            <div style="background:rgba(28,107,84,0.09);border-left:3px solid #1C6B54;padding:16px 20px;">
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:30px;color:#1C6B54;line-height:1.28;">{esc(core_row.get("right_title"), "주 3–4회 근력 50분")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:20px;color:#2E4A40;margin-top:6px;">{esc(core_row.get("right_sub"), "하체·둔근 관절 지지")}</div>
            </div>
          </div>

          <!-- Row 03: GOAL -->
          <div style="display:grid;grid-template-columns:132px 1fr 48px 1fr;padding:30px 0;align-items:center;">
            <div style="display:flex;align-items:center;gap:10px;">{ICON_TARGET}<span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#131416;">목표</span></div>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:29px;color:#131416;line-height:1.3;">{esc(goal_row.get("left_title"), "통증 없는 활동량")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:20px;color:#5A5955;margin-top:6px;">{esc(goal_row.get("left_sub"), "관절 지키며 감량 진행")}</div>
            </div>
            <div style="text-align:center;font-family:'IBM Plex Mono',monospace;font-size:22px;color:#8D8B84;">→</div>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:29px;color:#131416;line-height:1.3;">{esc(goal_row.get("right_title"), "기초대사 · 요요 방어")}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:20px;color:#5A5955;margin-top:6px;">{esc(goal_row.get("right_sub"), "5년 유지 체질 완성")}</div>
            </div>
          </div>
        </div>

        <div style="background:#111214;color:#F4F2EC;padding:26px 32px;display:flex;align-items:center;gap:16px;">
          <span style="width:9px;height:9px;background:#D9432B;display:inline-block;flex-shrink:0;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;color:#D9432B;flex-shrink:0;">STOP RULE</span>
          <span style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:24px;color:#F4F2EC;">{stop_rule}</span>
        </div>
      </div>

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;">120TO78 LAB</span>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:18px;">@120to78_fit</span>
      </div>
    </div>
    """)


# ==============================================================================
# SLIDE 5: DARK PRINCIPLE + HARDWARE PROTOCOL SWITCH
# ==============================================================================
def render_slide5_html(data: Dict[str, Any]) -> str:
    s5 = data.get("slide5", {})
    issue_num = esc(data.get("issue_number", "01"), "01")
    eyebrow = esc(s5.get("eyebrow_en"), "Remember One Principle")
    p1_raw = str(s5.get("principle_line1") or "체중이 무겁다면 걷기,").strip()
    p2_raw = str(s5.get("principle_line2") or "가벼워졌다면 근력 중심.").strip()
    p_size = fit_headline_size(p1_raw, p2_raw, 80)

    m1_tag = esc(s5.get("mode1_tag"), "MODE 01 · JOINT PROTECT")
    m2_tag = esc(s5.get("mode2_tag"), "MODE 02 · METABOLIC LOCK")
    m1_title = esc(s5.get("mode1_title"), "100+ KG")
    m1_sub = esc(s5.get("mode1_sub"), "평지 · 경사 걷기")
    m2_title = esc(s5.get("mode2_title"), "80 KG")
    m2_sub = esc(s5.get("mode2_sub"), "주 3–4회 근력 50분")
    note = esc(s5.get("footer_note"), "운동도 체중에 맞게 갈아입어야 관절이 끝까지 버텨요.")

    return wrap_doc(f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#111214;color:#F4F2EC;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%, rgba(79,163,135,0.065) 0%, transparent 56%);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(244,242,236,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(244,242,236,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:120px;right:64px;font-family:'Instrument Serif',serif;font-size:420px;line-height:0.8;color:rgba(244,242,236,0.035);pointer-events:none;user-select:none;">“</div>
      {GRAIN_DARK}

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1px solid rgba(244,242,236,0.16);">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#4FA387;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;letter-spacing:0.14em;color:#8E8D88;">ONE-LINE PRINCIPLE // ISSUE {issue_num}</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;color:#F4F2EC;">05 / {total_slides_label(data)}</span>
      </div>

      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:56px;padding:18px 0;">
        <div>
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:38px;color:#8FBAA9;margin-bottom:22px;">{eyebrow}</div>
          <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:{p_size}px;line-height:1.24;letter-spacing:-0.03em;">
            <div style="color:#F4F2EC;">{esc(p1_raw)}</div>
            <div style="color:#4FA387;margin-top:8px;">{esc(p2_raw)}</div>
          </div>
        </div>

        <div style="width:100%;border:1px solid rgba(244,242,236,0.18);background:rgba(244,242,236,0.025);padding:32px 36px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;font-family:'IBM Plex Mono',monospace;font-size:14px;letter-spacing:0.14em;color:#8E8D88;">
            <span>{m1_tag}</span>
            <span style="color:#4FA387;">PROTOCOL SWITCH</span>
            <span style="color:#4FA387;">{m2_tag}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:28px;">
            <div style="padding:20px 24px;border:1px solid rgba(217,67,43,0.45);background:rgba(217,67,43,0.08);">
              <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:46px;line-height:0.95;color:#F4F2EC;">{m1_title}</div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:24px;color:#E87D6B;margin-top:8px;">{m1_sub}</div>
            </div>

            <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
              <svg width="68" height="32" viewBox="0 0 68 32" fill="none">
                <rect x="1" y="1" width="66" height="30" rx="15" stroke="rgba(244,242,236,0.35)" stroke-width="1.5"/>
                <circle cx="51" cy="16" r="10" fill="#4FA387"/>
                <circle cx="17" cy="16" r="4" fill="#D9432B" fill-opacity="0.55"/>
              </svg>
              <span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:#8E8D88;letter-spacing:0.1em;">SHIFT</span>
            </div>

            <div style="padding:20px 24px;border:1.5px solid #4FA387;background:rgba(79,163,135,0.12);text-align:right;">
              <div class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:46px;line-height:0.95;color:#4FA387;">{m2_title}</div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:24px;color:#F4F2EC;margin-top:8px;">{m2_sub}</div>
            </div>
          </div>
        </div>

        <p style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:30px;line-height:1.62;letter-spacing:-0.015em;color:#A1A09A;">
          {note}
        </p>
      </div>

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(244,242,236,0.16);">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;color:#F4F2EC;">120TO78 LAB</span>
        <span style="display:flex;align-items:center;gap:12px;font-family:'IBM Plex Mono',monospace;font-size:18px;color:#8E8D88;">@120to78_fit {ARROW_THIN}</span>
      </div>
    </div>
    """)


# ==============================================================================
# SLIDE 6: 1-SEC POLL & OBSIDIAN SAVE NOTE CTA (Flush-aligned rows!)
# ==============================================================================
def render_slide6_html(data: Dict[str, Any]) -> str:
    s6 = data.get("slide6", {})
    eyebrow = esc(s6.get("eyebrow_en"), "Your Current Routine")
    q1 = esc(s6.get("question_line1"), "지금 운동은")
    q2 = esc(s6.get("question_line2"), "어느 쪽에 가까우세요?")
    opt1_t = esc(s6.get("opt1_title"), "뛰는 운동 위주")
    opt1_s = esc(s6.get("opt1_sub"), "러닝 · 점핑 · 버피 등 고충격 유산소")
    opt2_t = esc(s6.get("opt2_title"), "걷기 · 근력 위주")
    opt2_s = esc(s6.get("opt2_sub"), "경사 걷기 · 주 3–4회 하체 근력 루틴")
    reply_hint = esc(s6.get("reply_hint"), "댓글에 1 또는 2만 남겨주세요. 많이 나오는 고민부터 다음 편으로 다뤄드릴게요.")
    save_note = esc(s6.get("save_note"), "내일 운동 전 다시 보려면 저장해 두세요")

    return wrap_doc(f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#EBE9E3;color:#131416;padding:66px 76px 62px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="position:absolute;top:0;bottom:0;left:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      <div style="position:absolute;top:0;bottom:0;right:76px;width:1px;background:rgba(19,20,22,0.06);pointer-events:none;"></div>
      {GRAIN_LIGHT}

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:1.5px solid #131416;">
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="width:9px;height:9px;background:#1C6B54;display:inline-block;"></span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.12em;">READER CHECK // 1-SEC POLL</span>
        </div>
        <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.06em;">06 / {total_slides_label(data)}</span>
      </div>

      <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:center;gap:50px;padding:14px 0;">
        <div>
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:36px;color:#1C6B54;margin-bottom:12px;">{eyebrow}</div>
          <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:66px;line-height:1.22;letter-spacing:-0.03em;color:#131416;">
            {q1}<br/>{q2}
          </h2>
        </div>

        <div style="border-top:2px solid #131416;border-bottom:2px solid #131416;">
          <div style="display:grid;grid-template-columns:104px 1fr auto;align-items:center;padding:36px 24px;border-bottom:1px solid rgba(19,20,22,0.16);gap:24px;">
            <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:68px;line-height:0.85;color:#D9432B;">01</span>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:34px;color:#131416;line-height:1.28;">{opt1_t}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:23px;color:#5A5955;margin-top:6px;">{opt1_s}</div>
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#D9432B;letter-spacing:0.08em;">REPLY 1</span>
              {RADIO_RING_RED}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:104px 1fr auto;align-items:center;padding:36px 24px;gap:24px;background:rgba(28,107,84,0.055);">
            <span class="tab" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:68px;line-height:0.85;color:#1C6B54;">02</span>
            <div>
              <div style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:34px;color:#131416;line-height:1.28;">{opt2_t}</div>
              <div style="font-family:'Pretendard',sans-serif;font-size:23px;color:#3E544C;margin-top:6px;">{opt2_s}</div>
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#1C6B54;letter-spacing:0.08em;">REPLY 2</span>
              {RADIO_RING_GRN}
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:26px;">
          <p style="font-family:'Pretendard',sans-serif;font-weight:500;font-size:27px;line-height:1.55;color:#4E4D49;">
            {reply_hint}
          </p>

          <div style="background:#111214;color:#F4F2EC;padding:28px 34px;display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:18px;">
              {BOOKMARK_SVG}
              <span style="font-family:'Paperlogy',sans-serif;font-weight:600;font-size:27px;">{save_note}</span>
            </div>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;font-weight:600;letter-spacing:0.16em;color:#4FA387;">SAVE NOTE</span>
          </div>
        </div>
      </div>

      <div style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding-top:22px;border-top:1px solid rgba(19,20,22,0.2);">
        <span style="font-family:'IBM Plex Mono',monospace;font-size:17px;color:#4E4D49;">THREADS <strong style="color:#131416;">@120to78_fit</strong> · 매일 연재 중</span>
        <span style="display:flex;align-items:center;gap:12px;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.08em;color:#1C6B54;">{('120TO78 LAB ' + ARROW_THIN) if total_slides_label(data) == '07' else 'FOLLOW FOR NEXT ISSUE'}</span>
      </div>
    </div>
    """)


# ==============================================================================
# SLIDE 7: B2 BLACK MONOGRAPH CLOSING BACK COVER (Red -> Emerald Dual Contrast)
# ==============================================================================
def render_slide7_back_cover_html(data: Dict[str, Any]) -> str:
    bc = data.get("back_cover", {}) if isinstance(data.get("back_cover"), dict) else {}
    issue_num = esc(data.get("issue_number", "01"), "01")
    eyebrow = esc(bc.get("eyebrow_en"), "Stop Breaking. Start Building.")
    slogan_red = esc(bc.get("slogan_line1_accent"), "살만 빼는")
    slogan_l1_tail = esc(bc.get("slogan_line1_tail"), "운동 말고,")
    slogan_l2 = esc(bc.get("slogan_line2"), "몸이 오래 버티는 기준.")
    handle = esc(bc.get("handle"), "@120to78_fit")
    subtitle = esc(bc.get("subtitle"), "9년 차 물리치료사 · 트레이너가 기록하는 관절·운동·식단 기준")
    follow_sub = esc(bc.get("follow_sub"), "월~토 새 리포트 받기")
    save_sub = esc(bc.get("save_sub"), "운동 전 꺼내 보려면 저장")

    return wrap_doc(f"""
    <div class="kr" style="position:relative;width:1080px;height:1350px;background:#0C0D0F;color:#F4F2EC;padding:56px;display:flex;flex-direction:column;">
      <div style="position:absolute;inset:0;background:radial-gradient(circle at 28% 36%, rgba(217,67,43,0.065) 0%, transparent 45%), radial-gradient(circle at 72% 58%, rgba(79,163,135,0.10) 0%, transparent 50%);pointer-events:none;"></div>
      {GRAIN_DARK}

      <div style="position:relative;z-index:10;flex:1;border:1px solid rgba(244,242,236,0.14);padding:54px 62px;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
        <!-- Top Brand Stamp -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <div style="display:inline-flex;align-items:center;gap:12px;">
            <span style="width:8px;height:8px;background:#D9432B;display:inline-block;"></span>
            <span style="font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;letter-spacing:0.2em;color:#E6E4DE;">120TO78 LAB · ARCHIVE</span>
            <span style="width:8px;height:8px;background:#53B896;display:inline-block;"></span>
          </div>
          <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:14px;letter-spacing:0.16em;color:rgba(244,242,236,0.4);">ISSUE {issue_num} · CLOSING COVER</span>
        </div>

        <!-- Center Dual-Contrast Slogan + Calibration Beam + Handle -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:42px;">
          <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:44px;color:#A8A7A1;">
            {eyebrow}
          </div>

          <h2 style="font-family:'Paperlogy',sans-serif;font-weight:700;font-size:66px;line-height:1.3;letter-spacing:-0.03em;color:#F4F2EC;">
            <span style="color:#E05D47;">{slogan_red}</span> {slogan_l1_tail}<br/>
            <span style="color:#53B896;">{slogan_l2}</span>
          </h2>

          <!-- Signature Front-Cover Calibration Beam -->
          <div style="width:520px;display:flex;align-items:center;gap:16px;">
            <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#D9432B;letter-spacing:0.1em;">120KG</span>
            <div style="flex:1;height:2px;background:linear-gradient(90deg, #D9432B 0%, #53B896 100%);position:relative;">
              <span style="position:absolute;left:0;top:-4px;width:10px;height:10px;border-radius:50%;background:#D9432B;"></span>
              <span style="position:absolute;right:0;top:-4px;width:10px;height:10px;border-radius:50%;background:#53B896;"></span>
            </div>
            <span class="tab" style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:#53B896;letter-spacing:0.1em;">78KG · 5Y</span>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:16px;">
            <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:94px;line-height:0.92;letter-spacing:0.05em;color:#F4F2EC;">
              {handle}
            </div>
            <div style="font-family:'Pretendard',sans-serif;font-weight:400;font-size:24px;color:#9A9993;">
              {subtitle}
            </div>
          </div>
        </div>

        <!-- Bottom Action Strip -->
        <div style="border-top:1px solid rgba(244,242,236,0.14);padding-top:30px;display:grid;grid-template-columns:1fr 1px 1fr;align-items:center;">
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;letter-spacing:0.16em;color:#53B896;">+ FOLLOW</span>
            <span style="font-family:'Pretendard',sans-serif;font-size:22px;color:#E6E4DE;">{follow_sub}</span>
          </div>
          <div style="height:48px;background:rgba(244,242,236,0.14);"></div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <span style="font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;letter-spacing:0.16em;color:#E05D47;">BOOKMARK</span>
            <span style="font-family:'Pretendard',sans-serif;font-size:22px;color:#E6E4DE;">{save_sub}</span>
          </div>
        </div>
      </div>
    </div>
    """)
