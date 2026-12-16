"""Viral Reel & Carousel 5-Frame Visual Contact Sheet Extractor (for Claude Vision DNA analysis).

Extracts 5 strategic timestamps from any public Reel MP4 (0.3s, 20%, 45%, 72%, END)
or up to 5 slides from a Carousel into a compact, labeled horizontal Contact Sheet JPEG
(< 95 KB) and embeds both public `sheet_url` and Claude-ready `sheet_b64` inside `manifest.json`.
"""

import argparse
import base64
import datetime as dt
import io
import json
import re
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageOps

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"


def safe_id(raw: str, fallback: str = "ref") -> str:
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", str(raw or "").strip())
    return cleaned or fallback


def download_file(url: str, dest: Path, timeout: int = 28) -> bool:
    u = str(url or "").strip()
    if not u:
        return False
    if u.startswith("file://") or Path(u).exists():
        src = Path(u.replace("file://", ""))
        if src.exists() and src.is_file():
            dest.write_bytes(src.read_bytes())
            return True
    if not (u.startswith("http://") or u.startswith("https://")):
        return False
    try:
        req = urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "*/*"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = resp.read()
            if len(data) < 512:
                return False
            dest.write_bytes(data)
            return True
    except Exception:
        # Fallback to curl with redirects if urllib hits TLS/header quirk
        try:
            res = subprocess.run(
                ["curl", "-fsSL", "--max-time", str(timeout), "-A", UA, "-o", str(dest), u],
                capture_output=True,
                check=False,
            )
            return res.returncode == 0 and dest.exists() and dest.stat().st_size >= 512
        except Exception:
            return False


def probe_duration(video_path: Path) -> float:
    try:
        res = subprocess.run(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(video_path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        val = float((res.stdout or "0").strip())
        return val if val > 0.2 else 0.0
    except Exception:
        return 0.0


def stamp_panel(im: Image.Image, target_w: int, target_h: int, label: str) -> Image.Image:
    rgb = im.convert("RGB")
    panel = ImageOps.fit(rgb, (target_w, target_h), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    draw = ImageDraw.Draw(panel)
    pad_x, pad_y = 8, 5
    text_w = max(44, len(label) * 7 + pad_x * 2)
    draw.rectangle([8, 8, 8 + text_w, 8 + 22], fill=(14, 15, 18))
    draw.text((8 + pad_x, 8 + pad_y), label, fill=(244, 242, 236))
    return panel


def compose_strip(panels: List[Image.Image], gap: int = 8) -> Image.Image:
    w = sum(p.width for p in panels) + gap * max(0, len(panels) - 1)
    h = max(p.height for p in panels)
    canvas = Image.new("RGB", (w, h), (18, 19, 22))
    x = 0
    for p in panels:
        canvas.paste(p, (x, 0))
        x += p.width + gap
    return canvas


def encode_compact_jpeg(im: Image.Image, max_kb: int = 92) -> bytes:
    for q in (82, 76, 70, 62, 54):
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=q, optimize=True)
        data = buf.getvalue()
        if len(data) <= max_kb * 1024:
            return data
    # Last resort slight downscale
    scaled = im.resize((int(im.width * 0.8), int(im.height * 0.8)), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    scaled.save(buf, format="JPEG", quality=64, optimize=True)
    return buf.getvalue()


def extract_video_panels(video_path: Path, tmp_dir: Path) -> Tuple[List[Image.Image], float]:
    dur = probe_duration(video_path)
    if dur <= 0.2:
        dur = 12.0
    stamps = [
        min(0.3, dur * 0.03),
        dur * 0.20,
        dur * 0.45,
        dur * 0.72,
        max(0.0, dur - 0.55),
    ]
    panels: List[Image.Image] = []
    for idx, ts in enumerate(stamps):
        out_jpg = tmp_dir / f"frame_{idx}.jpg"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-ss", f"{ts:.2f}",
                "-i", str(video_path),
                "-frames:v", "1",
                "-q:v", "3",
                str(out_jpg),
            ],
            capture_output=True,
            check=False,
        )
        if out_jpg.exists() and out_jpg.stat().st_size > 200:
            try:
                with Image.open(out_jpg) as raw_im:
                    lbl = f"#{idx + 1} {ts:.1f}s" if idx < 4 else f"#5 END ({ts:.1f}s)"
                    panels.append(stamp_panel(raw_im, 256, 455, lbl))
            except Exception:
                pass
    return panels, round(dur, 1)


def process_item(item: Dict[str, Any], sheets_dir: Path, base_url: str) -> Dict[str, Any]:
    ref_id = safe_id(item.get("ref_id") or item.get("short_code") or "ref_01")
    fmt = str(item.get("format") or item.get("media_type") or "").strip().upper()
    video_url = str(item.get("video_url") or "").strip()
    display_url = str(item.get("display_url") or "").strip()
    image_urls = item.get("image_urls") if isinstance(item.get("image_urls"), list) else []
    image_urls = [str(u).strip() for u in image_urls if str(u).strip()]

    with tempfile.TemporaryDirectory(prefix=f"kf_{ref_id}_") as td:
        tdir = Path(td)
        panels: List[Image.Image] = []
        source_used = "none"
        dur_sec = 0.0

        # 1) Carousel multi-image strip
        if (fmt in ("CAROUSEL", "SIDECAR") or (len(image_urls) >= 2 and not video_url)) and image_urls:
            for idx, u in enumerate(image_urls[:5]):
                img_path = tdir / f"slide_{idx}.img"
                if download_file(u, img_path):
                    try:
                        with Image.open(img_path) as raw_im:
                            panels.append(stamp_panel(raw_im, 260, 325, f"SLIDE {idx + 1}"))
                    except Exception:
                        pass
            if panels:
                source_used = f"carousel_{len(panels)}slides"

        # 2) Reel / Video 5-keyframe strip
        if not panels and video_url:
            vid_path = tdir / "reel.mp4"
            if download_file(video_url, vid_path):
                panels, dur_sec = extract_video_panels(vid_path, tdir)
                if panels:
                    source_used = f"video_{len(panels)}frames"

        # 3) Fallback single thumbnail / cover
        if not panels and (display_url or image_urls):
            fb_url = display_url or image_urls[0]
            fb_path = tdir / "cover.img"
            if download_file(fb_url, fb_path):
                try:
                    with Image.open(fb_path) as raw_im:
                        panels.append(stamp_panel(raw_im, 420, 525, "COVER"))
                        source_used = "cover_fallback"
                except Exception:
                    pass

        if not panels:
            return {
                "ref_id": ref_id,
                "ok": False,
                "source_used": "none",
                "duration_sec": 0.0,
                "frame_count": 0,
                "sheet_url": "",
                "sheet_size_kb": 0.0,
                "sheet_b64": "",
            }

        strip = compose_strip(panels, gap=8)
        jpg_bytes = encode_compact_jpeg(strip, max_kb=92)
        out_jpg = sheets_dir / f"{ref_id}.jpg"
        out_jpg.write_bytes(jpg_bytes)
        b64 = base64.b64encode(jpg_bytes).decode("ascii")
        return {
            "ref_id": ref_id,
            "ok": True,
            "source_used": source_used,
            "duration_sec": dur_sec,
            "frame_count": len(panels),
            "sheet_url": f"{base_url.rstrip('/')}/sheets/{ref_id}.jpg",
            "sheet_size_kb": round(len(jpg_bytes) / 1024.0, 1),
            "sheet_b64": b64,
        }


def main() -> None:
    t0 = time.time()
    parser = argparse.ArgumentParser()
    parser.add_argument("--payload", required=True, help="Path to keyframes JSON payload")
    parser.add_argument("--out-dir", required=True, help="Output directory")
    parser.add_argument("--base-url", default="https://brainrow-lab.github.io/120to78-ig-renderer/jobs/keyframes", help="Public base URL")
    args = parser.parse_args()

    data = json.loads(Path(args.payload).read_text(encoding="utf-8"))
    out_dir = Path(args.out_dir)
    sheets_dir = out_dir / "sheets"
    sheets_dir.mkdir(parents=True, exist_ok=True)

    items = data.get("items") if isinstance(data.get("items"), list) else []
    results = [process_item(it, sheets_dir, args.base_url) for it in items[:6]]

    manifest = {
        "job_id": safe_id(data.get("job_id") or dt.datetime.now(dt.timezone.utc).strftime("kf_%Y%m%d_%H%M%S")),
        "status": "ok",
        "mode": "keyframes",
        "count": len(results),
        "ok_count": sum(1 for r in results if r["ok"]),
        "results": results,
        "elapsed_sec": round(time.time() - t0, 1),
        "rendered_at": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    summary = {k: v for k, v in manifest.items() if k != "results"}
    summary["results_meta"] = [{k: v for k, v in r.items() if k != "sheet_b64"} for r in results]
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
