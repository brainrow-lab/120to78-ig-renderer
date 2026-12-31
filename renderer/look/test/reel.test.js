const test = require('node:test'), assert = require('node:assert/strict'), C = require('../tokens.js');
const { NECK, DIET, STORY, post } = require('./post.js'), { card } = require('../card.js'), { reel, reelManifest } = require('../reel.js');
const more = { render_mode: 'reel', dm_share_cta: '목 뻐근한 동료에게 보내주세요', reel_b3_punch: '등이 굳으면 목이 대신 움직여요.', slide2: { key_point: '원인은 굳은 등에 있어요.' }, slide4: { row_core: { right_sub: '가슴을 열며 등을 풀어요' } } };
const N = post(NECK, more), D = post(DIET, more), SCALE = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/real_scale_120to78.jpg';
const page = (html, n) => html.split('<section id="p' + n + '"')[1].split('</section>')[0], text = (h) => h.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, ' ');

test('다섯 장면에 글이 빠짐없이 들어간다', () => {
  const h = reel(N).html; assert.equal(h.split('<section id="p').length - 1, 5);
  for (const [n, list] of [[1, [N.slide1.headline_line1, N.slide1.headline_line2, N.slide1.subcopy_line1]], [2, [N.slide2.headline_line1, N.slide2.headline_line2, N.slide2.key_point]], [3, [N.slide3.headline_line1, N.slide3.headline_line2, N.reel_b3_punch, N.slide3.safe_zone_label, ...N.slide3.bars.flatMap((b) => [b.label, b.word])]], [4, [N.slide4.headline_line1, N.slide4.headline_line2, N.slide4.row_stop.left_title, N.slide4.row_core.right_title, N.slide4.row_core.right_sub, N.slide4.row_goal.right_title, N.slide4.stop_rule]], [5, [N.dm_share_cta, '@120to78_fit']]]) for (const t of list) assert.ok(text(page(h, n)).includes(t), `${n}장면: ${t}`);
});

test("줄을 긋는 습관에 적힌 '금지'는 뺀다", () => {
  const h = page(reel(post(N, { slide4: { row_stop: { left_title: '러닝·점핑 금지' } } })).html, 4); assert.ok(h.includes('>러닝·점핑<i>'));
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
  const s = post(D, { evidence_photo_url: SCALE }); for (const f of [reel, (d) => card({ ...d, render_mode: '' })]) { assert.match(page(f(s).html, 1), /class="line"/); assert.doesNotMatch(page(f(D).html, 1), /class="line"/); }
});

// 인스타 프로필 화면은 릴스 표지의 위아래를 240px씩 잘라 가운데(3:4)만 보여 준다. 사진을 맨 위부터 그리면 무릎을 짚은 손이 잘려 나간다
test('릴스 표지는 프로필 화면에서 위아래가 잘려도 사진의 중요한 것이 보인다', () => {
  const list = require('../../../assets/catalog.json').photos.filter((x) => x.photo_mode === 'scene'), bad = []; let lowered = 0; assert.ok(list.length > 60);
  for (const x of list) {
    const h = page(reel(post(DIET, { ...more, evidence_photo_url: x.url })).html, 1), top = Number(h.match(/<img class="shot"[^>]*?;top:(-?\d+)px/)[1]), y = Math.round(top + x.focus[1] * 1080 / x.height), fade = h.includes(`linear-gradient(${C.ground} ${top}px,`);
    assert.ok(h.includes(x.filename), x.id); if (top) lowered++;
    if (y < 420 || top < 0 || top > 200 || fade !== top > 0) bad.push(`${x.id} 높이 ${y} 내림 ${top} ${fade ? '' : '막 없음'}`);
  }
  assert.deepEqual(bad, []); assert.ok(lowered > 20);
});

test('카드 표지와 릴스의 다른 장면은 사진을 내리지 않는다', () => {
  const knee = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/scene_knee_path.jpg', tops = (h) => [...h.matchAll(/<img class="shot"[^>]*?;top:(-?\d+)px/g)].map((m) => Number(m[1]));
  assert.deepEqual(tops(card(post(DIET, { evidence_photo_url: knee })).html).filter((t) => t > 0), []); const [cover, ...others] = tops(reel(post(DIET, { ...more, evidence_photo_url: knee })).html); assert.ok(cover > 100); assert.deepEqual(others.filter((t) => t > 0), []);
});

test('릴스 결과 목록은 n8n이 읽는 모양 그대로다', () => {
  const m = reelManifest(N, 'https://x.test/jobs/R-1/', { mb: 6.1, notes: [], mood: 'clinical_calm' });
  assert.equal(m.status, 'ok'); assert.equal(m.mode, 'reel'); assert.equal(m.video_url, 'https://x.test/jobs/R-1/reel.mp4'); assert.equal(m.cover_url, 'https://x.test/jobs/R-1/reel_cover.jpg');
  assert.deepEqual(m.media_urls, [m.video_url]); assert.deepEqual(m.media_types, ['VIDEO']); assert.equal(m.duration_sec, 18); assert.equal(m.fps, 30); assert.equal(m.file_size_mb, 6.1); assert.equal(m.slide2_mode, 'photo');
});

test('멈춤 문장이 비면 그 자리의 선도 그리지 않는다', () => {
  assert.doesNotMatch(page(reel(post(N, { slide4: { stop_rule: '' } })).html, 4), /class="txt stop"/); assert.match(page(reel(N).html, 4), /class="txt stop"/);
});

test('나레이션이 붙은 릴스는 결과 목록에 늘어난 길이와 AI 목소리라는 것을 적는다. 나레이션이 없으면 예전 그대로다', () => {
  const m = reelManifest(N, 'https://x.test/jobs/R-1/', { mb: 9.2, notes: [], mood: 'clinical_calm', sec: 40.57, voice: true }), plain = reelManifest(N, 'https://x.test/jobs/R-1/', { mb: 6.1, notes: [], mood: 'clinical_calm' });
  assert.equal(m.duration_sec, 40.57); assert.equal(m.ai_voice, true); assert.equal(plain.duration_sec, 18); assert.ok(!('ai_voice' in plain));
  assert.deepEqual(Object.keys(m).filter((k) => k !== 'ai_voice'), Object.keys(plain));
});

test('나레이션 화면도 색은 색 목록에 있는 것만 쓴다. 화면 안에서 도는 표시 코드(marks.js)에는 색도 바깥 주소도 적지 않는다', () => {
  const ok = new Set(Object.values(C).map((x) => x.toUpperCase())), { plan, cues } = require('../narrate.js'), { TALK, said } = require('./post.js'), v = said(TALK.lines), p = plan(v), narr = { total: p.total, at: p.at, map: p.map, marks: cues(p, v, TALK.marks).marks };
  for (const d of [N, D, STORY]) { const html = reel(d, narr).html, h = html.replace(/<script[\s\S]*?<\/script>/g, ''); assert.ok(h.length > reel(d).html.replace(/<script[\s\S]*?<\/script>/g, '').length); for (const c of h.match(/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) assert.ok(ok.has(c.slice(0, 7).toUpperCase()) || /^#(000|FFF)/i.test(c), c); assert.doesNotMatch(h, /undefined|NaN/); assert.match(html, /data-duration="[\d.]+"/); assert.equal(Number(html.match(/data-duration="([\d.]+)"/)[1]), p.total); }
  const code = require('fs').readFileSync(require('path').join(__dirname, '..', 'marks.js'), 'utf8'); assert.doesNotMatch(code, /#[0-9a-fA-F]{3,8}\b/); assert.doesNotMatch(code, /https?:\/\//);
});

test('나레이션이 없으면 화면에 표시 코드가 실리지 않는다', () => {
  for (const d of [N, D, STORY]) { const h = reel(d).html; assert.doesNotMatch(h, /narrate\(/); assert.doesNotMatch(h, /\.xb\{/); assert.equal(reel(d).sec, 18); }
  assert.match(reel(N, { total: 20, at: [0, 2.92, 6.34, 12.94, 16.34, 20], map: [[0, 0], [20, 18]], marks: [] }).html, /narrate\(/); assert.equal(reel(N, { total: 20, at: [], map: [], marks: [] }).sec, 20);
});
