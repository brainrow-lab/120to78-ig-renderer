// 본인 감량 이야기 릴스: 체중 그래프 장면
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { DIET, STORY, post } = require('./post.js'), { reel } = require('../reel.js'), { RECORD, AT, CRASH } = require('../weight.js'), { isStory } = require('../pick.js');
const page = (d, n) => reel(d).html.split('<section id="p' + n + '"')[1].split('</section>')[0], text = (h) => h.replace(/<br>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const SCALE = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/real_scale_120to78.jpg';

test('감량 이야기라고 적은 글만 체중 그래프로 그린다. 체중계 사진만으로는 바꾸지 않는다', () => {
  assert.equal(isStory(STORY), true); for (const d of [DIET, post(DIET, { evidence_photo_url: SCALE }), {}, { slide3: null }]) assert.equal(isStory(d), false);
  assert.match(page(post(DIET, { evidence_photo_url: SCALE }), 3), /class="row r0"/); assert.doesNotMatch(page(STORY, 3), /class="row/); assert.doesNotMatch(page(STORY, 4), /class="old"/);
});

test('다섯 장면에 글이 빠짐없이 들어간다', () => {
  const s = STORY; for (const [n, list] of [[1, [s.slide1.headline_line1, s.slide1.headline_line2, s.slide1.subcopy_line1]], [2, [s.slide2.headline_line1, s.slide2.headline_line2, s.slide2.key_point]], [3, [s.slide3.headline_line1, s.slide3.headline_line2, s.reel_b3_punch, s.slide3.safe_zone_label]], [4, [s.slide4.headline_line1, s.slide4.headline_line2, s.slide4.row_core.right_title, s.slide4.row_core.right_sub, s.slide4.stop_rule]], [5, [s.slide4.row_goal.right_title, s.dm_share_cta, '@120to78_fit']]]) for (const t of list) assert.ok(text(page(s, n)).includes(t), `${n}장면: ${t}`);
});

test('그래프의 숫자는 본인 기록에서만 나온다. 글에 적힌 막대는 쓰지 않는다', () => {
  assert.deepEqual(RECORD.points, [[0, 120], [6, 98], [24, 78]]); assert.deepEqual([RECORD.crash.down, RECORD.crash.up], [12, 18]);
  const d = post(STORY, { slide3: { bars: [{ label: '엉뚱한 막대', value: 9, word: '구십구' }] } });
  for (const n of [3, 4]) { const t = text(page(d, n)); for (const w of ['120kg', '98kg', '78kg', '6개월', '1년 6개월']) assert.ok(t.includes(w), `${n}장면: ${w}`); assert.doesNotMatch(t, /엉뚱한|구십구/); }
  for (const w of ['두 달 −12kg', '+18kg']) assert.ok(text(page(d, 2)).includes(w), w);
});

test('그래프는 기록을 같은 자로 그린다', () => {
  const near = (a, b) => assert.ok(Math.abs(a / b - 1) < .02, `${a} ${b}`), [a, b, c] = AT;
  near((b[1] - a[1]) / (c[1] - b[1]), 22 / 20); near((b[0] - a[0]) / (c[0] - b[0]), 6 / 18); near((CRASH[1][1] - CRASH[2][1]) / (CRASH[1][1] - CRASH[0][1]), 18 / 12);
});

test('셋째와 넷째 장면의 그래프는 같은 자리에 있다. 장면이 바뀌어도 선이 이어져 보인다', () => {
  const rules = (n) => page(STORY, n).match(/<line [^>]*y1="\d+"/g).map((x) => x.match(/y1="(\d+)"/)[1]); assert.deepEqual(rules(3), rules(4)); assert.equal(rules(3).length, 3);
  for (const n of [3, 4]) for (const p of AT) assert.ok(page(STORY, n).includes(String(p)), `${n}장면: ${p}`);
});

test('표지는 사진 칸이 비어 있어도 본인 체중계 사진이고, 목이 나오는 글이어도 뼈 그림을 쓰지 않는다', () => {
  assert.match(page(STORY, 1), /real_scale_120to78/); assert.match(page(STORY, 1), /class="line"/);
  const d = post(STORY, { body_part: '목·어깨', slide1: { headline_line1: '목이 뻐근할 때,' } }); assert.match(page(d, 1), /real_scale_120to78/); assert.doesNotMatch(reel(d).html, /class="plate/);
});

test('빈 칸이 있어도 undefined 같은 말이 새지 않는다', () => {
  for (const d of [{ slide3: { chart: 'my_weight' } }, post(STORY, { slide4: { row_core: { right_sub: '\u200b' }, stop_rule: '' }, dm_share_cta: null })]) assert.doesNotMatch(text(reel(d).html.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '')), /undefined|NaN|null|\[object/);
});

test('선이 움직이는 동안 숫자가 같이 내려가고, 같은 때로 돌아오면 같은 그림이다', { skip: !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요' }, async () => {
  const { chromium } = require('playwright-core'), { open } = require('../render.js'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-'));
  try {
    const f = path.join(dir, 'a.html'); fs.writeFileSync(f, reel(STORY).html); const { p } = await open(b, pathToFileURL(f).href, 1080, 1920);
    const at = (t) => p.evaluate((t) => { seek(t); const see = (q) => Number(getComputedStyle(document.querySelector(q)).opacity), kg = (n) => parseInt(document.querySelector(`#p${n} .count`).textContent, 10); return { kg3: kg(3), kg4: kg(4), run3: see('#p3 .run'), run4: see('#p4 .run'), dip: see('#p2 .dip'), peak: see('#p2 .peak'), plane: see('#p5 .plane'), send: see('#p5 .end') }; }, t);
    const mid = await at(7.4); assert.ok(mid.kg3 > 98 && mid.kg3 < 120 && mid.run3 > .9, JSON.stringify(mid));
    let x = await at(3.6); assert.equal(x.dip, 0); assert.equal(x.peak, 0); x = await at(4.4); assert.ok(x.dip > .9); assert.equal(x.peak, 0); x = await at(5.3); assert.ok(x.peak > .9);
    x = await at(7.74); assert.equal(x.kg3, 98); x = await at(11.95); assert.ok(x.kg4 > 78 && x.kg4 < 98 && x.run4 > .9, JSON.stringify(x)); x = await at(12.24); assert.equal(x.kg4, 78);
    // 선이 움직이는 내내 그래프 글자끼리 겹치지 않는다
    const clash = (t, n) => p.evaluate(([t, n]) => { seek(t); const see = (e) => { let o = 1; for (let x = e; x && x.id !== 'root'; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; }, list = [...document.querySelectorAll('#p' + n + ' .chart text')].filter((e) => see(e) > .12).map((e) => { const r = e.getBoundingClientRect(), h = r.height * .2; return { s: e.textContent, l: r.left, r: r.right, t: r.top + h, b: r.bottom - h }; }), out = []; list.forEach((a, i) => list.slice(i + 1).forEach((b) => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2) out.push(a.s + '/' + b.s); })); return { out, all: list.map((x) => x.s) }; }, [t, n]);
    for (const [n, from, to] of [[3, 6.76, 7.8], [4, 11.38, 12.3]]) for (let t = from; t < to; t += .04) { const c = await clash(t, n); assert.deepEqual(c.out, [], `${n}장면 ${t.toFixed(2)}초`); assert.ok(c.all.some((s) => /kg/.test(s)), `${n}장면 ${t.toFixed(2)}초: 숫자가 안 보여요`); }
    x = await at(16.6); assert.ok(x.plane > .9 && x.send > .9); assert.deepEqual(await at(7.4), mid);
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
