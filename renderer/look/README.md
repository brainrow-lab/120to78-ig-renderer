# 카드·릴스 틀 — 어두운 판화, 엑스레이 색

2026-12-24부터 @120to78_fit 카드와 릴스는 이 폴더로 그린다. 예전 틀(`renderer/render_carousel.py`, `renderer/reels_renderer.py`)은 지우지 않고 남겨 두었다.

## 그리기
```
cd renderer/look && npm ci && node node_modules/playwright-core/cli.js install chromium-headless-shell
node render.js --payload 글.json --out-dir 폴더 --base-url 주소 [--jobs 3] [--stills]
npm test
```
- 글의 `render_mode`가 `reel`이면 릴스를, 아니면 카드를 그린다
- `--stills`는 움직임 없이 그림만 뽑는다. 글이 자리에 맞는지 볼 때 쓴다
- 글꼴이나 그림이 빠지면 깨진 카드를 내보내지 않고 멈춘다
- `manifest.json`의 `notes`에는 눈으로 볼 곳이 적힌다: 글자가 겹치거나 붙거나 끝에 닿음, 제목이 길어 줄을 나눔, 글꼴에 없는 글자
- main이 아닌 가지에서 작업을 돌리면 올리지 않고 결과만 남긴다(`gh run download`)
- 글자 자리 시험(`test/fit.test.js`)은 진짜 크롬으로 잰다. `CHROME_EXECUTABLE_PATH`가 없으면 건너뛴다

## 파일
- `tokens.js` 색. 다른 파일에는 색을 직접 적지 않는다(시험이 막는다)
- `pick.js` 글을 읽고 목·허리 그림을 쓸지, 사진을 쓸지 고른다. 표지와 그래프 제목에 그 부위가 나올 때만 뼈에 불을 켠다
- `plates.js` 뼈 판화 자리, `style.js` 글꼴과 공통 모양
- `card.js` 카드 일곱 장, `reel.js` 릴스 다섯 장면
- `page.js` 글자 맞추기·움직임·깨진 곳 찾기, `render.js` 찍어서 묶기
- `../sound.py` 릴스 음악과 효과음(예전 릴스와 같은 소리)

## 카드
1080×1350, 7장. 움직이는 장은 5초이고, 첫 장면과 끝 장면이 모두 완성된 그림이다. 피드에서 멈춰 보여도 빠진 것이 없다.

## 릴스
1080×1920, 18초. 글은 인스타 단추에 가리지 않는 자리(가로 64~934, 세로 268~1484)에만 둔다. 첫 0.72초는 멈춘 완성 그림이고 표지 사진으로도 쓴다. 끝에서는 첫 장면으로 돌아온다.

움직임은 `sound.py`의 소리에 맞춰 둔다. 한쪽을 바꾸면 다른 쪽도 바꾼다.

| 초 | 소리 | 화면 |
|---|---|---|
| 1.88 / 4.00 | 핑 | 원인에 불 / 둘째 줄 |
| 2.96 / 6.38 / 10.98 / 14.38 | 바람 | 빛 한 줄이 지나가며 다음 장면 |
| 7.72 | 쿵 | 셋째 막대가 끝에 닿음 |
| 12.22 | 딸깍 | 옛 습관에 줄이 그어짐 |
| 15.62 | 화음 | 종이비행기 |

## 예전 틀로 되돌리기
`.github/workflows/render-carousel.yml`의 그리는 줄을 바꾼다.
- 카드: `python3 renderer/render_carousel.py … --fps 30`
- 릴스: `python3 renderer/reels_renderer.py … --fps 30`
- 설치 줄: `pip install playwright==1.49.1 pillow && playwright install chromium`

## 그림과 글꼴의 출처
- `plate-back.jpg`, `plate-front.jpg`, `plate-cage.jpg`, `plate-side.jpg`: 1824년 뼈 판화(John Barclay 지음, Edward Mitchell 새김). 위키미디어 공용, 저작권 끝남
- `NotoSerifKR.ttf`(구글 글꼴), `WantedSans-*.woff2`: SIL Open Font License. 글은 `*-OFL.txt`
- `gsap.min.js` 3.15.0: GSAP Standard License(https://gsap.com/standard-license), 저작권 글은 파일 맨 위
