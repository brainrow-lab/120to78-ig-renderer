"""4-part 1px sports-medical SVG schematic library for Master v3 Slide 3.

Every schematic exposes the exact same 4 animated element IDs so the deterministic
Safe-Zone Breach motion script drives any body part identically:
  - #patella      : target joint / load focal region (fill-opacity animated on surge)
  - #patellaRing  : shockwave impact ring (r & stroke-opacity animated on impact)
  - #forceArrow   : vermilion impact vector group (translate animated on impact)
  - #bwReadout    : live numeric load readout text
"""

import html


def resolve_schematic_key(body_part: str, pillar: str = "") -> str:
    txt = f"{body_part or ''} {pillar or ''}".lower()
    if any(k in txt for k in ["허리", "척추", "디스크", "요추", "골반", "spine", "back", "lumbar"]):
        return "spine"
    if any(k in txt for k in ["어깨", "목", "경추", "승모", "회전근", "shoulder", "neck", "cervical"]):
        return "shoulder"
    if any(k in txt for k in ["대사", "식단", "혈당", "체중", "지방", "인슐린", "수면", "습관", "metabolic", "diet"]):
        return "metabolic"
    return "knee"


def build_schematic_svg(body_part: str, pillar: str, peak_label: str, vector_label: str = "IMPACT VECTOR") -> str:
    key = resolve_schematic_key(body_part, pillar)
    peak_esc = html.escape(peak_label)
    vec_esc = html.escape(vector_label)

    if key == "spine":
        return f"""
        <svg viewBox="0 0 320 350" width="320" height="350" style="display:block;overflow:visible;">
          <circle cx="144" cy="182" r="106" fill="none" stroke="rgba(19,20,22,0.11)" stroke-width="1" stroke-dasharray="3 5"/>
          <line x1="16" y1="182" x2="296" y2="182" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>
          <line x1="144" y1="46" x2="144" y2="316" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>

          <!-- Upper & lower lumbar vertebral blocks (L3, L4, L5, S1) -->
          <rect x="108" y="68" width="56" height="32" rx="3" fill="#EBE9E3" stroke="#131416" stroke-width="2.2"/>
          <rect x="114" y="114" width="56" height="34" rx="3" fill="#EBE9E3" stroke="#131416" stroke-width="2.4"/>
          <rect x="114" y="198" width="56" height="34" rx="3" fill="#EBE9E3" stroke="#131416" stroke-width="2.4"/>
          <polygon points="116,246 168,246 154,296 122,296" fill="#EBE9E3" stroke="#131416" stroke-width="2.2"/>

          <!-- Posterior spinous processes -->
          <line x1="108" y1="84" x2="86" y2="94" stroke="#5A5955" stroke-width="1.8"/>
          <line x1="114" y1="131" x2="90" y2="142" stroke="#5A5955" stroke-width="1.8"/>
          <line x1="114" y1="215" x2="90" y2="226" stroke="#5A5955" stroke-width="1.8"/>

          <!-- Focal L4-L5 Intervertebral Disc (#patella / #patellaRing) -->
          <rect id="patella" x="114" y="158" width="60" height="30" rx="14" fill="#D9432B" fill-opacity="0.16" stroke="#D9432B" stroke-width="2.5"/>
          <circle id="patellaRing" cx="164" cy="173" r="16" fill="none" stroke="#D9432B" stroke-width="2" stroke-opacity="0"/>

          <!-- Flexion arc -->
          <path d="M 80 120 A 64 64 0 0 0 80 236" fill="none" stroke="#1C6B54" stroke-width="1.8"/>
          <text x="14" y="174" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#1C6B54">SHEAR</text>
          <text x="14" y="194" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">AXIS</text>

          <!-- Impact Vector Arrow -->
          <g id="forceArrow">
            <line x1="286" y1="154" x2="196" y2="171" stroke="#D9432B" stroke-width="3.2"/>
            <polygon points="188,173 203,163 206,177" fill="#D9432B"/>
          </g>

          <text id="bwReadout" x="304" y="114" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="38" font-weight="800" fill="#D9432B">{peak_esc}</text>
          <text x="304" y="132" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#D9432B" letter-spacing="0.6">{vec_esc}</text>
          <text x="16" y="28" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955" letter-spacing="1.2">SCHEMATIC // L4–L5</text>
          <text x="304" y="338" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">LUMBAR DISC LOAD</text>
        </svg>
        """

    if key == "shoulder":
        return f"""
        <svg viewBox="0 0 320 350" width="320" height="350" style="display:block;overflow:visible;">
          <circle cx="144" cy="182" r="106" fill="none" stroke="rgba(19,20,22,0.11)" stroke-width="1" stroke-dasharray="3 5"/>
          <line x1="16" y1="182" x2="296" y2="182" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>
          <line x1="144" y1="46" x2="144" y2="316" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>

          <!-- Scapula & Acromion arch -->
          <path d="M 74 114 L 146 114 C 176 114 190 128 190 144" fill="none" stroke="#131416" stroke-width="3.2" stroke-linecap="round"/>
          <polygon points="72,116 124,158 102,262 66,214" fill="#EBE9E3" stroke="#131416" stroke-width="2"/>

          <!-- Humeral head & shaft -->
          <circle cx="156" cy="192" r="28" fill="#EBE9E3" stroke="#131416" stroke-width="2.4"/>
          <line x1="164" y1="220" x2="188" y2="306" stroke="#131416" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="188" cy="306" r="5" fill="#131416"/>

          <!-- Subacromial Impingement Zone (#patella / #patellaRing) -->
          <ellipse id="patella" cx="164" cy="154" rx="22" ry="11" transform="rotate(-10 164 154)" fill="#D9432B" fill-opacity="0.16" stroke="#D9432B" stroke-width="2.5"/>
          <circle id="patellaRing" cx="164" cy="154" r="16" fill="none" stroke="#D9432B" stroke-width="2" stroke-opacity="0"/>

          <!-- Abduction arc -->
          <path d="M 218 242 A 76 76 0 0 0 226 144" fill="none" stroke="#1C6B54" stroke-width="1.8" stroke-dasharray="4 3"/>
          <text x="16" y="174" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#1C6B54">ARC</text>
          <text x="16" y="194" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">SPACE</text>

          <g id="forceArrow">
            <line x1="286" y1="142" x2="202" y2="152" stroke="#D9432B" stroke-width="3.2"/>
            <polygon points="193,153 208,144 210,158" fill="#D9432B"/>
          </g>

          <text id="bwReadout" x="304" y="110" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="38" font-weight="800" fill="#D9432B">{peak_esc}</text>
          <text x="304" y="128" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#D9432B" letter-spacing="0.6">{vec_esc}</text>
          <text x="16" y="28" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955" letter-spacing="1.2">SCHEMATIC // GHJ</text>
          <text x="304" y="338" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">SUBACROMIAL LOAD</text>
        </svg>
        """

    if key == "metabolic":
        return f"""
        <svg viewBox="0 0 320 350" width="320" height="350" style="display:block;overflow:visible;">
          <!-- Precision scientific grid -->
          <line x1="28" y1="68" x2="28" y2="288" stroke="rgba(19,20,22,0.32)" stroke-width="1.5"/>
          <line x1="28" y1="288" x2="296" y2="288" stroke="rgba(19,20,22,0.32)" stroke-width="1.5"/>
          <line x1="28" y1="216" x2="296" y2="216" stroke="rgba(28,107,84,0.55)" stroke-width="1.5" stroke-dasharray="4 4"/>
          <rect x="28" y="216" width="268" height="72" fill="rgba(28,107,84,0.08)"/>

          <!-- Stable metabolic curve (green) -->
          <path d="M 32 256 C 92 254, 144 236, 198 240 C 244 244, 272 252, 294 254" fill="none" stroke="#1C6B54" stroke-width="2.4"/>

          <!-- Overload spike curve -->
          <path d="M 32 256 C 88 256, 128 118, 174 118 C 218 118, 240 274, 294 270" fill="none" stroke="#131416" stroke-width="2.2" stroke-dasharray="5 3"/>

          <!-- Focal Spike Peak (#patella / #patellaRing) -->
          <circle id="patella" cx="174" cy="122" r="14" fill="#D9432B" fill-opacity="0.18" stroke="#D9432B" stroke-width="2.5"/>
          <circle id="patellaRing" cx="174" cy="122" r="16" fill="none" stroke="#D9432B" stroke-width="2" stroke-opacity="0"/>

          <g id="forceArrow">
            <line x1="282" y1="122" x2="202" y2="122" stroke="#D9432B" stroke-width="3.2"/>
            <polygon points="193,122 208,115 208,129" fill="#D9432B"/>
          </g>

          <text x="36" y="236" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#1C6B54">SAFE BASELINE</text>
          <text id="bwReadout" x="296" y="88" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="38" font-weight="800" fill="#D9432B">{peak_esc}</text>
          <text x="296" y="106" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#D9432B" letter-spacing="0.6">{vec_esc}</text>
          <text x="16" y="28" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955" letter-spacing="1.2">SCHEMATIC // METABOLIC</text>
          <text x="304" y="338" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">LOAD AMPLITUDE</text>
        </svg>
        """

    # Default: Knee Patellofemoral Joint (PFJ) — exact approved Master v3 graphic
    return f"""
    <svg viewBox="0 0 320 350" width="320" height="350" style="display:block;overflow:visible;">
      <circle cx="136" cy="182" r="106" fill="none" stroke="rgba(19,20,22,0.11)" stroke-width="1" stroke-dasharray="3 5"/>
      <circle cx="136" cy="182" r="72" fill="none" stroke="rgba(19,20,22,0.08)" stroke-width="1"/>
      <line x1="16" y1="182" x2="296" y2="182" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>
      <line x1="136" y1="46" x2="136" y2="316" stroke="rgba(19,20,22,0.09)" stroke-width="1"/>

      <line x1="74" y1="64" x2="152" y2="174" stroke="#131416" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="74" cy="64" r="5" fill="#131416"/>
      <circle cx="152" cy="182" r="22" fill="#EBE9E3" stroke="#131416" stroke-width="2"/>
      <line x1="152" y1="206" x2="108" y2="310" stroke="#131416" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="108" cy="310" r="5" fill="#131416"/>
      <line x1="130" y1="206" x2="176" y2="206" stroke="#131416" stroke-width="2"/>

      <ellipse id="patella" cx="186" cy="174" rx="10" ry="17" transform="rotate(14 186 174)" fill="#D9432B" fill-opacity="0.16" stroke="#D9432B" stroke-width="2.5"/>
      <circle id="patellaRing" cx="186" cy="174" r="16" fill="none" stroke="#D9432B" stroke-width="2" stroke-opacity="0"/>

      <line x1="118" y1="82" x2="186" y2="156" stroke="#5A5955" stroke-width="1.4" stroke-dasharray="4 3"/>
      <line x1="184" y1="194" x2="148" y2="256" stroke="#5A5955" stroke-width="1.4" stroke-dasharray="4 3"/>

      <g id="forceArrow">
        <line x1="286" y1="154" x2="206" y2="170" stroke="#D9432B" stroke-width="3.2"/>
        <polygon points="198,172 213,162 216,176" fill="#D9432B"/>
      </g>

      <path d="M 110 124 A 56 56 0 0 0 106 232" fill="none" stroke="#1C6B54" stroke-width="1.8"/>
      <text x="16" y="176" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="600" fill="#1C6B54">FLEX</text>
      <text x="16" y="196" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">LOAD</text>

      <text id="bwReadout" x="304" y="114" text-anchor="end" font-family="Barlow Condensed, sans-serif" font-size="38" font-weight="800" fill="#D9432B">{peak_esc}</text>
      <text x="304" y="132" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#D9432B" letter-spacing="0.6">{vec_esc}</text>

      <text x="16" y="28" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955" letter-spacing="1.2">SCHEMATIC // PFJ</text>
      <text x="304" y="338" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5A5955">PATELLA COMPRESSION</text>
    </svg>
    """
