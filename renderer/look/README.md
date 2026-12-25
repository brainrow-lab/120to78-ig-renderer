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
- 글자 자리(`test/fit.test.js`)와 움직임(`test/motion.test.js`)은 진짜 크롬으로 잰다. `CHROME_EXECUTABLE_PATH`가 없으면 건너뛴다

## 파일
- `tokens.js` 색. 다른 파일에는 색을 직접 적지 않는다(시험이 막는다)
- `pick.js` 글을 읽고 목·허리 그림을 쓸지, 사진을 쓸지 고른다. 표지와 그래프 제목에 그 부위가 나올 때만 뼈에 불을 켠다
- `plates.js` 뼈 판화 자리, `style.js` 글꼴과 공통 모양
- `card.js` 카드 일곱 장, `reel.js` 릴스 다섯 장면, `weight.js` 본인 감량 이야기 릴스의 체중 그래프 장면
- `page.js` 글자 맞추기·움직임·깨진 곳 찾기, `render.js` 찍어서 묶기
- `../sound.py` 릴스 음악과 효과음(예전 릴스와 같은 소리)

## 카드
1080×1350, 7장. 일곱 장이 모두 움직인다(2026-12-25부터. 그 전에는 2장·7장과 글로 묻는 6장이 멈춰 있었다). 한 장은 5초이고, 첫 장면과 끝 장면이 모두 완성된 그림이다. 피드에서 멈춰 보여도 빠진 것이 없다.

| 장 | 움직임 |
|---|---|
| 1 표지 | 뼈 그림이면 아픈 곳이 뛰고 선이 원인으로 이어진다. 사진이면 사진이 천천히 다가온다. 둘 다 둘째 줄에 불이 켜진다 |
| 2 이야기 | 카메라가 사진으로 다가가고, 제목에서 이야기로 불이 옮겨 간다 |
| 3 그래프 | 막대가 하나씩 자란다. 뼈 그림이 있으면 마지막 막대와 함께 아픈 곳이 붉어진다 |
| 4 바꾸기 | 옛 습관에 줄이 그어지고 새 습관이 또렷해진다 |
| 5 한 문장 | 사진이나 뼈가 다가오고 둘째 줄에 불이 켜진다 |
| 6 물음 | 1번과 2번이 차례로 켜지고 끝에 댓글 안내에 불이 온다. 어깨 높이나 앉는 자세를 물으면 기운 그림이 바로 섰다가 돌아온다 |
| 7 마무리 | 사진이 다가오고, 둘째 줄과 저장하라는 말에 차례로 불이 켜진다 |

표지만 멈추려면 글에 `slide1_motion: false`를 적는다.

## 릴스
1080×1920, 18초. 글은 인스타 단추에 가리지 않는 자리(가로 64~934, 세로 268~1484)에만 둔다. 첫 0.72초는 멈춘 완성 그림이고 표지 사진으로도 쓴다. 끝에서는 첫 장면으로 돌아온다.

움직임은 `sound.py`의 소리에 맞춰 둔다. 한쪽을 바꾸면 다른 쪽도 바꾼다.

| 초 | 소리 | 화면 |
|---|---|---|
| 1.88 / 4.00 | 핑 | 원인에 불 / 둘째 줄 |
| 2.96 / 6.38 / 10.98 / 14.38 | 바람 | 빛 한 줄이 지나가며 다음 장면 |
| 7.72 | 쿵 | 셋째 막대가 끝에 닿음 |
| 12.22 | 딸깍 | 옛 습관에 줄이 그어짐 |
| 4.00 / 4.80 / 7.72 / 12.22 | 핑 / 북 / 쿵 / 딸깍 | 감량 이야기: 바닥 / +18kg / 98kg / 78kg에 닿음 |
| 15.62 | 화음 | 종이비행기 |

### 본인 감량 이야기
글의 `slide3.chart`에 `"my_weight"`라고 적으면 막대그래프 대신 본인 체중 그래프를 그린다. 막대 3개와 "하지 마세요 / 하세요" 틀은 통증 글에 맞춘 것이라, 감량 이야기를 넣으면 98kg 전환점이나 요요 18kg 같은 알맹이가 빠졌다(2026-12-24, REEL-2026-003).

| 장면 | 그림(정해져 있음) | 글이 들어가는 칸 |
|---|---|---|
| 1 | 체중계 120.0에서 78.0 | `slide1.headline_line1·2`, `subcopy_line1` |
| 2 | 두 달 −12kg, 도로 +18kg | `slide2.headline_line1·2`, `key_point` |
| 3 | 처음 6개월, 120에서 98kg | `slide3.headline_line1·2`, `reel_b3_punch`, `safe_zone_label` |
| 4 | 다음 1년 6개월, 98에서 78kg | `slide4.headline_line1·2`, `row_core.right_title`·`right_sub`, `stop_rule` |
| 5 | 곧게 가는 선과 종이비행기 | `slide4.row_goal.right_title`, `dm_share_cta` |

- 그래프의 숫자는 `weight.js`의 `RECORD`에서만 나온다. 글에 적힌 막대는 쓰지 않으니 `slide3.bars`와 `slide4.row_stop`은 비워 둔다
- 장면 순서와 그림이 정해져 있으니 글도 이 순서(실패, 처음 구간, 다음 구간, 지금)로 쓴다. 순서가 다른 글에는 쓰지 않는다
- 카드에는 아직 없다. 카드에 이 값을 적으면 무시하고 막대를 그린다

## 예전 틀로 되돌리기
`.github/workflows/render-carousel.yml`의 그리는 줄을 바꾼다.
- 카드: `python3 renderer/render_carousel.py … --fps 30`
- 릴스: `python3 renderer/reels_renderer.py … --fps 30`
- 설치 줄: `pip install playwright==1.49.1 pillow && playwright install chromium`
- 예전 틀은 본인 감량 이야기(`my_weight`)를 모른다. 막대가 없는 글이라 엉뚱한 기본 문구가 들어가니, 되돌린 동안에는 그런 글을 다시 그리지 않는다

## 그림과 글꼴의 출처
- `plate-back.jpg`, `plate-front.jpg`, `plate-cage.jpg`, `plate-side.jpg`: 1824년 뼈 판화(John Barclay 지음, Edward Mitchell 새김). 위키미디어 공용, 저작권 끝남
- `NotoSerifKR.ttf`(구글 글꼴), `WantedSans-*.woff2`: SIL Open Font License. 글은 `*-OFL.txt`
- `gsap.min.js` 3.15.0: GSAP Standard License(https://gsap.com/standard-license), 저작권 글은 파일 맨 위
