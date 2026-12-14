# 120TO78 LAB — Instagram Carousel Motion & Editorial Renderer (`Master v3 · Option B`)

`@120to78_fit` 인스타그램 6장 캐러셀을 **월 \$0**로 자동 렌더링·호스팅하는 Playwright + FFmpeg + GitHub Actions 파이프라인입니다.

## 출력 규격 (`1080×1350`, 4:5)
- **1장 (`01.mp4` 또는 `01.jpg`):** 의미 우선 대형 한글 표지 (`slide1_motion: true` 시 핵심 반전 문장 모션 + **0.72초 선명 Hero Hold**, **BT.709**, **우측 상단 캐러셀 아이콘 회피** 적용)
- **2장 (`02.jpg`):** `evidence_photo_url` 유무에 따라 **2A(실사 증거 프레임)** / **2B(2단 대비 지표 카드)** 자동 분기
- **3장 (`03.mp4`):** 4개 부위(`무릎`·`허리`·`어깨·목`·`대사·식단`) `1px` 역학 도해 + 안전선 돌파 모션
- **4장 (`04.jpg`):** Option C 보강판 1:1 처방 매트릭스 + `STOP RULE` 바
- **5장 (`05.jpg`):** 다크 옵시디언 한 줄 원칙 + `PROTOCOL SWITCH` 도식
- **6장 (`06.jpg`):** 1초 선택 질문(`01`/`02`) + 북마크 `SAVE NOTE` 바

## 트리거 방식
- **n8n 자동 호출:** `POST /repos/brainrow-lab/120to78-ig-renderer/dispatches` (`event_type: "render_carousel"`, `client_payload: <JSON>`)
- **수동 테스트:** Actions → `Render Master v3 IG Carousel` → `Run workflow`
- **결과 매니페스트:** `https://brainrow-lab.github.io/120to78-ig-renderer/jobs/<job_id>/manifest.json`
