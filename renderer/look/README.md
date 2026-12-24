# 카드·릴스 틀 — 어두운 판화, 엑스레이 색

2026-12-24부터 @120to78_fit 카드는 이 폴더로 그린다. 예전 틀(`renderer/render_carousel.py`)은 지우지 않고 남겨 두었다.

## 그리기
```
cd renderer/look && npm ci && node node_modules/playwright-core/cli.js install chromium-headless-shell
node render.js --payload 글.json --out-dir 폴더 --base-url 주소 [--jobs 3] [--stills]
npm test
```
- `--stills`는 움직임 없이 그림만 뽑는다. 글이 자리에 맞는지 볼 때 쓴다
- 글꼴이나 그림이 빠지면 깨진 카드를 내보내지 않고 멈춘다
- `manifest.json`의 `notes`에는 눈으로 볼 곳이 적힌다: 글자가 겹치거나 끝에 닿음, 제목이 길어 줄을 나눔, 글꼴에 없는 글자
- main이 아닌 가지에서 작업을 돌리면 올리지 않고 결과만 남긴다(`gh run download`)

## 파일
- `tokens.js` 색. 다른 파일에는 색을 직접 적지 않는다(시험이 막는다)
- `pick.js` 글을 읽고 목·허리 그림을 쓸지, 사진을 쓸지 고른다. 표지와 그래프 제목에 그 부위가 나올 때만 뼈에 불을 켠다
- `plates.js` 뼈 판화 자리, `style.js` 글꼴과 공통 모양, `card.js` 일곱 장, `page.js` 글자 맞추기·움직임·깨진 곳 찾기, `render.js` 찍어서 묶기
- 움직이는 장은 5초이고, 첫 장면과 끝 장면이 모두 완성된 그림이다. 피드에서 멈춰 보여도 빠진 것이 없다

## 예전 틀로 되돌리기
`.github/workflows/render-carousel.yml`에서 카드 줄을 `python3 renderer/render_carousel.py … --fps 30`으로 바꾸고, 설치 줄의 `carousel` 갈래를 지운다.

## 그림과 글꼴의 출처
- `plate-back.jpg`, `plate-front.jpg`, `plate-cage.jpg`, `plate-side.jpg`: 1824년 뼈 판화(John Barclay 지음, Edward Mitchell 새김). 위키미디어 공용, 저작권 끝남
- `NotoSerifKR.ttf`(구글 글꼴), `WantedSans-*.woff2`: SIL Open Font License. 글은 `*-OFL.txt`
- `gsap.min.js` 3.15.0: GSAP Standard License(https://gsap.com/standard-license), 저작권 글은 파일 맨 위
