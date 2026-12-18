"""Deterministic Playwright + FFmpeg Master v3 Option B Carousel Renderer.

Renders 6 Instagram-compliant 1080x1350 slides:
  - Slide 1: 4.5s 30fps H.264 BT.709 MP4 (if slide1_motion=true) or crisp JPG (if false)
             + always exports 01_thumb.jpg for Telegram/fallback preview
  - Slide 2: Auto-branches 2A (real photo) vs 2B (clinical metric contrast) JPG
  - Slide 3: 4.2s 30fps H.264 BT.709 Safe-Zone Breach MP4
  - Slide 4, 5, 6: Crisp 1080x1350 sRGB JPGs
  - manifest.json: Exact media_urls + media_types consumed by n8n 07 & 08!
"""

import argparse
import asyncio
import base64
import datetime as dt
import json
import os
import shutil
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from typing import Optional

from playwright.async_api import async_playwright
from templates import (
    render_slide1_html,
    render_slide2_html,
    render_slide3_html,
    render_slide4_html,
    render_slide5_html,
    render_slide6_html,
    render_slide7_back_cover_html,
)


REPO_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = REPO_ROOT / "assets"


def load_asset_catalog() -> dict:
    cat_path = ASSETS_DIR / "catalog.json"
    if not cat_path.exists():
        return {}
    try:
        raw = json.loads(cat_path.read_text(encoding="utf-8"))
        by_key = {}
        for item in raw.get("photos", []):
            for k in (item.get("id"), item.get("filename"), item.get("url"), f"assets/{item.get('filename')}"):
                if k:
                    by_key[str(k).strip()] = item
        return by_key
    except Exception:
        return {}


def resolve_photo_and_meta(url_or_path: str) -> tuple[Optional[str], dict]:
    src = (url_or_path or "").strip()
    if not src:
        return None, {}
    catalog = load_asset_catalog()
    meta = catalog.get(src, {})

    # Instant local lookup for bundled assets/ (works offline & avoids CDN latency during GitHub Actions!)
    local_candidate = None
    if meta and meta.get("filename"):
        cand = ASSETS_DIR / meta["filename"]
        if cand.exists():
            local_candidate = cand
    elif "/assets/" in src:
        fname = src.split("/assets/", 1)[1].split("?", 1)[0].strip()
        cand = ASSETS_DIR / fname
        if cand.exists():
            local_candidate = cand
            meta = catalog.get(fname, meta)

    if local_candidate is not None:
        raw = local_candidate.read_bytes()
        ext = local_candidate.suffix.lower()
        ctype = "image/png" if ext == ".png" else ("image/webp" if ext == ".webp" else "image/jpeg")
        return f"data:{ctype};base64," + base64.b64encode(raw).decode("ascii"), meta

    if src.startswith("data:image/"):
        return src, meta
    try:
        if src.startswith(("http://", "https://")):
            req = urllib.request.Request(src, headers={"User-Agent": "Mozilla/5.0 (120to78-ig-renderer)"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read()
                ctype = resp.headers.get_content_type() or "image/jpeg"
                if not ctype.startswith("image/"):
                    ctype = "image/jpeg"
        else:
            p = Path(src)
            if not p.exists():
                return None, meta
            raw = p.read_bytes()
            ext = p.suffix.lower()
            ctype = "image/png" if ext == ".png" else ("image/webp" if ext == ".webp" else "image/jpeg")
        if len(raw) < 256:
            return None, meta
        return f"data:{ctype};base64," + base64.b64encode(raw).decode("ascii"), meta
    except Exception as exc:
        print(f"[warn] Evidence photo fetch failed ({src}): {exc}; falling back to Type 2B metric card.")
        return None, meta


async def render_static_jpg(page, html_str: str, out_jpg: Path) -> None:
    await page.set_content(html_str, wait_until="networkidle")
    await page.evaluate("async () => { await document.fonts.ready; }")
    await page.wait_for_timeout(200)
    await page.screenshot(path=str(out_jpg), type="jpeg", quality=94)


async def render_motion_mp4(page, html_str: str, out_mp4: Path, duration: float, fps: int = 30, thumb_jpg: Optional[Path] = None) -> None:
    """Lossless PNG capture -> native 30fps H.264 High 4.0 (-crf 16, BT.709) + 48kHz stereo AAC +faststart."""
    await page.set_content(html_str, wait_until="networkidle")
    await page.evaluate("async () => { await document.fonts.ready; }")
    await page.wait_for_timeout(200)

    n_frames = int(round(duration * fps))
    with tempfile.TemporaryDirectory(prefix="ig_frames_") as tmp:
        frames_dir = Path(tmp)
        prev_sig = None
        prev_png = None
        unique_shots = 0
        for i in range(n_frames):
            u = i / n_frames
            sig = await page.evaluate("(u) => window.setFrame(u)", u)
            frame_png = frames_dir / f"f_{i:04d}.png"
            if sig is not None and sig == prev_sig and prev_png is not None:
                os.link(prev_png, frame_png)
            else:
                await page.screenshot(path=str(frame_png), type="png")
                unique_shots += 1
                prev_sig = sig
                prev_png = frame_png
            if i == 0 and thumb_jpg is not None:
                await page.screenshot(path=str(thumb_jpg), type="jpeg", quality=94)

        print(f"[render] {out_mp4.name}: {n_frames} frames ({unique_shots} unique PNG shots, {n_frames - unique_shots} instant hold hardlinks)")
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(frames_dir / "f_%04d.png"),
            "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
            "-c:v", "libx264", "-profile:v", "high", "-level", "4.0",
            "-pix_fmt", "yuv420p", "-r", str(fps), "-g", str(fps),
            "-crf", "17", "-preset", "medium",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:a", "aac", "-b:a", "128k",
            "-shortest", "-movflags", "+faststart", "-use_editlist", "0",
            str(out_mp4),
        ], check=True)


async def run_render(payload: dict, out_dir: Path, base_url: str, fps: int = 30) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    job_id = str(payload.get("job_id") or payload.get("ig_row_id") or dt.datetime.now(dt.timezone.utc).strftime("job_%Y%m%d_%H%M%S"))

    raw_s1m = payload.get("slide1_motion", True)
    slide1_motion = raw_s1m if isinstance(raw_s1m, bool) else str(raw_s1m).strip().lower() not in ("false", "0", "no", "off")

    raw_bc = payload.get("include_back_cover", True)
    include_back_cover = raw_bc if isinstance(raw_bc, bool) else str(raw_bc).strip().lower() not in ("false", "0", "no", "off")

    photo_uri, photo_meta = resolve_photo_and_meta(str(payload.get("evidence_photo_url") or ""))
    slide2_mode = "photo" if photo_uri else "metric"
    slide2_photo_mode = (
        str(payload.get("slide2", {}).get("photo_mode") or payload.get("photo_mode") or photo_meta.get("photo_mode") or "proof")
        if photo_uri else "none"
    )

    exec_path = os.environ.get("CHROME_EXECUTABLE_PATH")
    if not exec_path and Path("/usr/bin/google-chrome").exists():
        exec_path = "/usr/bin/google-chrome"

    launch_kwargs = {"args": ["--no-sandbox", "--font-render-hinting=none"]}
    if exec_path:
        launch_kwargs["executable_path"] = exec_path

    async with async_playwright() as p:
        browser = await p.chromium.launch(**launch_kwargs)
        page = await browser.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=1)

        # Slide 1: Option B MP4 (with 0.72s Hero Hold + BT.709) or Option A Static JPG
        if slide1_motion:
            s1_html = render_slide1_html(payload, is_motion=True)
            await render_motion_mp4(page, s1_html, out_dir / "01.mp4", duration=4.5, fps=fps, thumb_jpg=out_dir / "01_thumb.jpg")
            s1_file, s1_type = "01.mp4", "VIDEO"
        else:
            s1_html = render_slide1_html(payload, is_motion=False)
            await render_static_jpg(page, s1_html, out_dir / "01.jpg")
            shutil.copy2(out_dir / "01.jpg", out_dir / "01_thumb.jpg")
            s1_file, s1_type = "01.jpg", "IMAGE"

        # Slide 2: Auto 2A (photo: scene vs proof) vs 2B (metric)
        await render_static_jpg(page, render_slide2_html(payload, photo_data_uri=photo_uri, photo_meta=photo_meta), out_dir / "02.jpg")

        # Slide 3: Safe-Zone Breach Biomechanics MP4
        await render_motion_mp4(page, render_slide3_html(payload), out_dir / "03.mp4", duration=4.2, fps=fps, thumb_jpg=out_dir / "03_thumb.jpg")

        # Slides 4, 5, 6: Crisp Static JPGs
        await render_static_jpg(page, render_slide4_html(payload), out_dir / "04.jpg")
        await render_static_jpg(page, render_slide5_html(payload), out_dir / "05.jpg")
        await render_static_jpg(page, render_slide6_html(payload), out_dir / "06.jpg")

        # Slide 7: Signature B2 Black Brand Closing Back Cover (when enabled)
        if include_back_cover:
            await render_static_jpg(page, render_slide7_back_cover_html(payload), out_dir / "07.jpg")

        await browser.close()

    base = base_url.rstrip("/")
    files = [s1_file, "02.jpg", "03.mp4", "04.jpg", "05.jpg", "06.jpg"]
    types = [s1_type, "IMAGE", "VIDEO", "IMAGE", "IMAGE", "IMAGE"]
    thumbs = [f"{base}/01_thumb.jpg", f"{base}/02.jpg", f"{base}/03_thumb.jpg", f"{base}/04.jpg", f"{base}/05.jpg", f"{base}/06.jpg"]
    if include_back_cover:
        files.append("07.jpg")
        types.append("IMAGE")
        thumbs.append(f"{base}/07.jpg")

    manifest = {
        "job_id": job_id,
        "status": "ok",
        "template_version": "master_v3_option_b",
        "slide1_motion": slide1_motion,
        "slide2_mode": slide2_mode,
        "slide2_photo_mode": slide2_photo_mode,
        "include_back_cover": include_back_cover,
        "slide_count": len(files),
        "media_urls": [f"{base}/{f}" for f in files],
        "media_types": types,
        "preview_thumbs": thumbs,
        "file_sizes_kb": {f: round((out_dir / f).stat().st_size / 1024, 1) for f in files},
        "rendered_at": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--payload", required=True, help="Path to JSON payload file")
    parser.add_argument("--out-dir", required=True, help="Output directory for rendered media")
    parser.add_argument("--base-url", default="https://brainrow-lab.github.io/120to78-ig-renderer/jobs/sample", help="Public base URL for manifest links")
    parser.add_argument("--fps", type=int, default=30, help="Native video FPS (default 30)")
    args = parser.parse_args()

    payload = json.loads(Path(args.payload).read_text(encoding="utf-8"))
    asyncio.run(run_render(payload, Path(args.out_dir), args.base_url, fps=args.fps))


if __name__ == "__main__":
    main()
