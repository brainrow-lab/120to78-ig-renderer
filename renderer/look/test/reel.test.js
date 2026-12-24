const test = require('node:test'), assert = require('node:assert/strict'), C = require('../tokens.js');
const { NECK, DIET, STORY, post } = require('./post.js'), { card } = require('../card.js'), { reel, reelManifest } = require('../reel.js');
const more = { render_mode: 'reel', dm_share_cta: '목 뻐근한 동료에게 보내주세요', reel_b3_punch: '등이 굳으면 목이 대신 움직여요.', slide2: { key_point: '원인은 굳은 등에 있어요.' }, slide4: { row_core: { right_sub: '가슴을 열며 등을 풀어요' } } };
const N = post(NECK, more), D = post(DIET, more), SCALE = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/real_scale_120to78.jpg';
const page = (html, n) => html.split('<section id="p' + n + '"')[1].split('</section>')[0], text = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, ' ');

test('다섯 장면에 글이 빠짐없이 들어간다', () => {
  const h = reel(N).html; assert.equal(h.split('<section id="p').length - 1, 5);
  for (const [n, list] of [[1, [N.slide1.headline_line1, N.slide1.headline_line2, N.slide1.subcopy_line1]], [2, [N.slide2.headline_line1, N.slide2.headline_line2, N.slide2.key_point]], [3, [N.slide3.headline_line1, N.slide3.headline_line2, N.reel_b3_punch, N.slide3.safe_zone_label, ...N.slide3.bars.flatMap((b) => [b.label, b.word])]], [4, [N.slide4.headline_line1, N.slide4.headline_line2, N.slide4.row_stop.left_title, N.slide4.row_core.right_title, N.slide4.row_core.right_sub, N.slide4.row_goal.right_title, N.slide4.stop_rule]], [5, [N.dm_share_cta, '@120to78_fit']]]) for (const t of list) assert.ok(text(page(h, n)).includes(t), `${n}장면: ${t}`);
});

test('셋째 장면의 한 줄이 비면 그래프 설명으로 채운다', () => {
  assert.ok(text(page(reel(post(N, { reel_b3_punch: '' })).html, 3)).includes(N.slide3.body_line2));
  assert.ok(text(page(reel(post(N, { reel_b3_punch: '', slide3: { body_line2: '' } })).html, 3)).includes(N.slide3.body_line1));
});

test('빈 칸이 있어도 undefined 같은 말이 새지 않는다', () => {
  for (const d of [{}, { slide3: { bars: [] } }, { slide1: {}, slide4: {}, dm_share_cta: null }]) assert.doesNotMatch(text(reel(d).html), /undefined|NaN|null|\[object/);
});

test('글 속의 꺾쇠가 화면 코드를 깨지 않는다', () => assert.ok(reel(post(N, { dm_share_cta: '<b>친구</b>에게' })).html.includes('&lt;b&gt;친구&lt;/b&gt;에게')));

test('색은 색 목록에 있는 것만, 그림과 글꼴은 저장소 안의 파일만 쓴다', () => {
  const ok = new Set(Object.values(C).map((x) => x.toUpperCase()).concat('#000', '#FFF', '#000000', '#FFFFFF'));
  for (const d of [N, D, STORY, post(D, { evidence_photo_url: SCALE })]) { const h = reel(d).html.replace(/<script[\s\S]*?<\/script>/g, ''); for (const c of h.match(/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) assert.ok(ok.has(c.slice(0, 7).toUpperCase()), c); assert.deepEqual((h.match(/https?:\/\/[^\s"')]+/g) || []).filter((u) => !/www\.w3\.org/.test(u)), []); }
});

test('체중계 사진 표지에는 120에서 78로 가는 선을 긋고, 다른 사진 표지에는 긋지 않는다', () => {
  const s = post(D, { evidence_photo_url: SCALE }); for (const f of [reel, card]) { assert.match(page(f(s).html, 1), /class="line"/); assert.doesNotMatch(page(f(D).html, 1), /class="line"/); }
});

test('릴스 결과 목록은 n8n이 읽는 모양 그대로다', () => {
  const m = reelManifest(N, 'https://x.test/jobs/R-1/', { mb: 6.1, notes: [], mood: 'clinical_calm' });
  assert.equal(m.status, 'ok'); assert.equal(m.mode, 'reel'); assert.equal(m.video_url, 'https://x.test/jobs/R-1/reel.mp4'); assert.equal(m.cover_url, 'https://x.test/jobs/R-1/reel_cover.jpg');
  assert.deepEqual(m.media_urls, [m.video_url]); assert.deepEqual(m.media_types, ['VIDEO']); assert.equal(m.duration_sec, 18); assert.equal(m.fps, 30); assert.equal(m.file_size_mb, 6.1); assert.equal(m.slide2_mode, 'photo');
});

test('멈춤 문장이 비면 그 자리의 선도 그리지 않는다', () => {
  assert.doesNotMatch(page(reel(post(N, { slide4: { stop_rule: '' } })).html, 4), /class="txt stop"/); assert.match(page(reel(N).html, 4), /class="txt stop"/);
});
