# @120to78_fit 카드·릴스 그리는 기계

n8n이 글을 보내면 GitHub Actions가 인스타그램 카드와 릴스를 그려 GitHub Pages에 올린다. 돈이 들지 않는다.

## 나오는 것
| | 크기 | 내용 |
|---|---|---|
| 카드 | 1080×1350, 7장 | 1·3·4·5·6장은 5초 영상, 2·7장은 사진 |
| 릴스 | 1080×1920, 18초 | 영상 하나(`reel.mp4`)와 표지 사진(`reel_cover.jpg`) |
| 터진 영상 살펴보기 | 그림 한 장 | 다른 영상의 중요한 순간을 모은 표 |

모습과 움직임, 색을 바꾸려면 [`renderer/look/README.md`](renderer/look/README.md)를 본다. 2026-12-24에 새 틀로 바꿨고, 예전 틀로 되돌리는 법도 거기에 있다.

## 부르는 법
- n8n: `POST /repos/brainrow-lab/120to78-ig-renderer/dispatches` 에 `event_type`을 `render_carousel`, `render_reel`, `extract_keyframes` 중 하나로 보낸다
- 손으로: Actions → `Render Master v3 IG Carousel & Reels` → `Run workflow`. main이 아닌 가지에서 돌리면 올리지 않고 결과만 3일 남긴다
- 결과 목록: `https://brainrow-lab.github.io/120to78-ig-renderer/jobs/<job_id>/manifest.json`
