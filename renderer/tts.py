"""릴스 나레이션의 목소리: 장면마다 한 줄씩 AI 목소리(edge-tts)로 읽고, 낱말마다 말하는 때를 같이 적는다.

혼자 돌리기: python3 renderer/tts.py --lines 줄.json --out-dir 폴더 [--voice ko-KR-HyunsuMultilingualNeural] [--rate +8%]
줄.json은 ["첫 장면에서 할 말", "", …]. 빈 줄은 건너뛴다. 줄마다 N.mp3와 N.json([{"w": 낱말, "t": 시작(초), "d": 길이(초)}, …])을 남긴다.
소리와 낱말의 때를 한 번에 받으므로 둘은 늘 맞는다. 화면의 보충 표시는 이 낱말의 때에 맞춰 나온다(look/narrate.js).

edge-tts는 마이크로소프트 엣지의 '소리 내어 읽기'를 빌려 쓰는 비공식 통로라 가끔 끊긴다. 몇 번 다시 해 보고, 끝내 안 되면 0이 아닌 값으로 끝난다.
그러면 릴스는 나레이션 없이 그려지고 결과 목록(manifest)의 notes에 까닭이 남는다. 다른 목소리 통로로 바꾸려면 이 파일만 같은 모양의 결과를 내도록 바꾸면 된다.
"""

import argparse
import asyncio
import io
import json
import os
import sys

TRIES = 5


async def one(text: str, voice: str, rate: str, stem: str) -> None:
    import edge_tts  # pip install edge-tts==7.4.2

    audio, words = bytearray(), []
    async for c in edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary").stream():
        if c["type"] == "audio":
            audio += c["data"]
        elif c["type"] == "WordBoundary":
            words.append({"w": c["text"], "t": c["offset"] / 1e7, "d": c["duration"] / 1e7})
    if len(audio) < 2000 or not words:
        raise RuntimeError("empty voice")
    with open(stem + ".mp3", "wb") as f:
        f.write(audio)
    with io.open(stem + ".json", "w", encoding="utf8") as f:
        f.write(json.dumps(words, ensure_ascii=False))


async def main(a) -> None:
    lines = json.load(io.open(a.lines, encoding="utf8"))
    os.makedirs(a.out_dir, exist_ok=True)
    for i, text in enumerate(lines, 1):
        text = str(text or "").strip()
        if not text:
            continue
        for n in range(TRIES):
            try:
                await asyncio.wait_for(one(text, a.voice, a.rate, os.path.join(a.out_dir, str(i))), 45)
                break
            except Exception as e:
                print(f"[voice] line {i} try {n + 1}/{TRIES}: {type(e).__name__}: {e}", file=sys.stderr, flush=True)
                if n == TRIES - 1:
                    raise SystemExit(f"voice failed on line {i}: {type(e).__name__}: {e}")
                await asyncio.sleep(4)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--lines", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--voice", default="ko-KR-HyunsuMultilingualNeural")
    ap.add_argument("--rate", default="+8%")
    asyncio.run(main(ap.parse_args()))
