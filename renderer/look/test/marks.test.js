// 나레이션이 붙은 릴스 화면을 진짜 브라우저로 본다: 늘어난 시간에도 원래 릴스의 그림이 나오고, 보충 표시는 제 낱말에 맞춰 나오고, 첫 화면과 끝 화면은 표지 그대로다. 브라우저가 없으면 건너뛴다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { NECK, BACK, DIET, STORY, TALK, said, post } = require('./post.js'), { reel } = require('../reel.js'), { open } = require('../render.js'), { plan, time, cues } = require('../narrate.js');
const skip = !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요';
const more = { render_mode: 'reel', dm_share_cta: '목 뻐근한 동료에게 보내주세요', reel_b3_punch: '등이 굳으면 목이 대신 움직여요.', slide2: { key_point: '원인은 굳은 등에 있어요.' }, slide4: { row_core: { right_sub: '가슴을 열며 등을 풀어요' } } }, N = post(NECK, more), D = post(DIET, more);
// 낱말마다 sec초씩 말한다고 치고 만든 나레이션. sec가 크면 장면이 늘어난다
const talk = (marks = [], sec = .6, lines = TALK.lines) => { const v = said(lines, sec), p = plan(v), c = cues(p, v, marks); return { p, marks: c.marks, narr: { total: p.total, at: p.at, map: p.map, marks: c.marks } }; };
// 두 그림에서 눈에 띄게 다른 점의 몫(0~1)
const differ = (p, a, b) => p.evaluate(async (two) => {
  const [m, n] = await Promise.all(two.map(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 540, 960); return g.getImageData(0, 0, 540, 960).data; }));
  let k = 0; for (let i = 0; i < m.length; i += 4) if (Math.abs(m[i] - n[i]) + Math.abs(m[i + 1] - n[i + 1]) + Math.abs(m[i + 2] - n[i + 2]) > 24) k++; return k / (m.length / 4);
}, [a.toString('base64'), b.toString('base64')]);
const SAME = .0005;
// 화면 둘(원래 릴스, 나레이션 릴스)을 열고 f를 돌린다
async function pages(d, narr, f) {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH, args: ['--allow-file-access-from-files'] }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'marks-'));
  try {
    const [a, x] = await Promise.all([reel(d).html, reel(d, narr).html].map(async (h, i) => { const file = path.join(dir, i + '.html'); fs.writeFileSync(file, h); const o = await open(b, pathToFileURL(file).href, 1080, 1920); return { ...o, at: async (t) => { await o.p.evaluate((t) => seek(t), t); return o.shot(); } }; }));
    await f(a, x);
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
}
// 그 글이 적힌 표시가 지금 보이는지, 어디에 있는지
const label = (o, text) => o.p.evaluate((text) => {
  const e = [...document.querySelectorAll('#root *')].find((x) => !x.children.length && x.textContent === text && x.closest('.xb')); if (!e) return null;
  let seen = 1; for (let x = e; x && x.id !== 'root'; x = x.parentElement) { const s = getComputedStyle(x); if (s.visibility === 'hidden' || s.display === 'none' || /inset\([^)]*\s100%\s/.test(s.clipPath)) seen = 0; seen *= Number(s.opacity); }
  const r = e.getBoundingClientRect(); return { seen, box: [r.left, r.top, r.right, r.bottom].map(Math.round) };
}, text);

test('말이 장면보다 짧으면 화면은 원래 릴스와 같다', { skip }, async () => {
  const t = talk([], .1); assert.equal(t.p.total, 18);
  await pages(N, t.narr, async (a, x) => { for (const u of [0, 1.3, 3.1, 7.8, 12.3, 15.7, 17.9]) assert.ok(await differ(a.p, await a.at(u), await x.at(u)) < SAME, u + '초의 그림이 달라요'); });
});

test('장면이 늘어나도 그때그때의 화면은 원래 릴스에 있는 그림이다', { skip }, async () => {
  const t = talk([], .6), at = t.p.at; assert.ok(t.p.total > 30);
  await pages(N, t.narr, async (a, x) => {
    for (const u of [at[0] + 1.5, at[1] - .06, at[1] + .2, at[1] + 4, at[2] + 1.4, at[2] + 6, at[3] + 1.3, at[3] + 5, at[4] + 1.3, at[4] + 4, t.p.total - .2]) assert.ok(await differ(a.p, await a.at(time(t.p.map, u)), await x.at(u)) < SAME, u.toFixed(2) + '초의 그림이 달라요');
  });
});

test('표시는 제 낱말 전에는 없고, 낱말이 지나면 보인다', { skip }, async () => {
  const t = talk(TALK.marks), first = (s) => Math.min(...t.marks.filter((m) => m.scene === s).map((m) => m.u)), last = (s) => Math.max(...t.marks.filter((m) => m.scene === s).map((m) => m.u));
  await pages(N, t.narr, async (a, x) => {
    assert.deepEqual(x.notes, a.notes);
    for (const s of [1, 2, 3, 4, 5]) {
      // 둘째 장면은 첫 이름이 나오기 0.6초 전부터 사진이 어두워진다
      const u = first(s) - (s === 2 ? .64 : .04); assert.ok(await differ(a.p, await a.at(time(t.p.map, u)), await x.at(u)) < SAME, `${s}장면: 낱말 전에 표시가 보여요`);
      const v = Math.min(last(s) + (s === 5 ? .4 : 1.2), t.p.at[s] - .2); assert.ok(await differ(a.p, await a.at(time(t.p.map, v)), await x.at(v)) > SAME * 2, `${s}장면: 낱말이 지나도 표시가 없어요`);
    }
    for (const m of t.marks.filter((m) => m.kind === 'tag' || m.kind === 'name')) {
      await x.at(m.u - .04); assert.ok((await label(x, m.text)).seen < .05, m.text + ': 낱말 전에 보여요');
      await x.at(Math.max(m.u, m.v || 0) + 1); for (const w of [m.text, m.sub].filter(Boolean)) { const l = await label(x, w); assert.ok(l.seen > .95, w + ': 낱말이 지나도 안 보여요'); assert.ok(l.box[0] >= 60 && l.box[1] >= 262 && l.box[2] <= 938 && l.box[3] <= 1490, `${w}: 단추에 가리는 자리에 있어요 ${l.box}`); }
    }
  });
});

test('나레이션 내내 보충 표시의 글자는 다른 글자와 겹치지 않는다', { skip }, async () => {
  const t = talk(TALK.marks);
  await pages(N, t.narr, async (a, x) => { const seen = new Set(); for (let u = 0; u < t.p.total; u += .2) for (const n of await x.p.evaluate((u) => { seek(u); return clash(); }, u)) seen.add(`${u.toFixed(1)}초 ${n}`); assert.deepEqual([...seen], []); });
});

test('첫 화면과 끝 화면은 표시 없이 표지 그대로다', { skip }, async () => {
  const t = talk(TALK.marks);
  await pages(N, t.narr, async (a, x) => {
    assert.ok(await differ(a.p, await a.at(0), await x.at(0)) < SAME, '첫 화면이 달라요'); assert.ok(await differ(a.p, await a.at(18 - 1 / 30), await x.at(t.p.total - 1 / 30)) < SAME, '끝 화면이 달라요');
    await x.at(t.p.total - .5); await x.at(0); assert.ok(await differ(a.p, await a.at(0), await x.shot()) < SAME, '끝까지 갔다 돌아오면 첫 화면이 달라요');
  });
});

test('놓을 자리가 없는 표시와 화면에 없는 글의 밑줄은 빼고 까닭을 적는다', { skip }, async () => {
  const t = talk([...TALK.marks, { scene: 2, at: '먼저', kind: 'mark', text: '화면에 없는 글' }]);
  await pages(D, t.narr, async (a, x) => {
    const mine = x.notes.filter((n) => /^나레이션/.test(n)); assert.deepEqual(x.notes.filter((n) => !/^나레이션/.test(n)), a.notes);
    for (const w of ['아픈 곳', '원인은 여기', '굳은 등', '무리 집중', '화면에 없는 글']) assert.ok(mine.some((n) => n.includes(w)), w + '에 대한 말이 없어요: ' + mine.join(' | '));
    for (const m of t.marks.filter((m) => m.kind === 'name')) { await x.at(m.v + 1); assert.ok((await label(x, m.text)).seen > .95, m.text); }
    assert.equal(await label(x, '아픈 곳'), null);
  });
});

test('표시 글자의 꺾쇠가 화면을 깨지 않는다', { skip }, async () => {
  const bad = '</script><b>굵게</b>', t = talk([{ scene: 1, at: '목만', kind: 'tag', on: 'ache', text: bad }]);
  await pages(N, t.narr, async (a, x) => { await x.at(t.marks[0].u + 1); assert.ok((await label(x, bad)).seen > .95); });
});

test('표시 글자가 화면 끝에 닿거나 다른 글자와 겹치면 적는다', { skip }, async () => {
  const t = talk([{ scene: 1, at: '원인이', kind: 'tag', on: 'cause', text: '원인은 바로 여기 등 한가운데에 있어요' }, { scene: 2, at: '등', kind: 'name', text: '등', sub: '아주 길게 적어서 오른쪽 끝을 넘어가 버리는 설명이에요' }]);
  await pages(N, t.narr, async (a, x) => {
    const at = async (u) => x.p.evaluate((u) => { seek(u); return clash(); }, u);
    assert.deepEqual(await at(t.marks[0].u - .1), []); assert.match((await at(t.marks[0].u + 1)).join(' | '), /1장: 보충 표시가 끝에 닿아요\(원인은 바로/); assert.match((await at(t.marks[1].v + 1)).join(' | '), /2장: 보충 표시가 끝에 닿아요\(아주 길게/);
  });
});

test('이름표가 제 쪽에 들어갈 자리가 없으면 반대쪽에 선다(체중계 표지처럼 고리가 화면 끝에 있을 때)', { skip }, async () => {
  const t = talk([{ scene: 1, at: '목만', kind: 'tag', on: 'ache', text: '처음 120kg' }, { scene: 1, at: '원인이', kind: 'tag', on: 'cause', text: '지금 78kg' }]);
  await pages(post(STORY, more), t.narr, async (a, x) => {
    assert.deepEqual(x.notes, a.notes); await x.at(t.marks[1].u + 1); assert.deepEqual(await x.p.evaluate(() => clash()), []);
    const one = await label(x, '처음 120kg'), two = await label(x, '지금 78kg'); for (const l of [one, two]) { assert.ok(l.seen > .95); assert.ok(l.box[0] >= 60 && l.box[2] <= 938, `화면 밖이에요 ${l.box}`); }
    assert.ok(one.box[2] < two.box[0] || two.box[2] < one.box[0], '두 이름표가 겹쳐요');
  });
});

test('이름표가 다른 글자에 바짝 붙으면 적는다', { skip }, async () => {
  const t = talk([{ scene: 3, at: '무리가', kind: 'tag', on: 'hot', text: '무리 집중' }]);
  await pages(post(BACK, more), t.narr, async (a, x) => { await x.at(t.marks[0].u + 1); assert.match((await x.p.evaluate(() => clash())).join(' | '), /3장: 보충 표시가 글자에 너무 붙어요\(무리 집중 \/ 무리해요\)/); });
  // 목 릴스의 같은 이름표는 막대 글자와 줄이 달라서 괜찮다
  await pages(N, t.narr, async (a, x) => { await x.at(t.marks[0].u + 1); assert.deepEqual(await x.p.evaluate(() => clash()), []); });
});

test('이름표를 붙일 수 없는 자리(종이비행기나 큰 이름의 고리처럼 번지기만 하는 곳)에 적은 이름표는 빼고 적는다', { skip }, async () => {
  const t = talk([{ scene: 5, at: '보내', kind: 'tag', on: 'plane', text: '보내기' }, { scene: 2, at: '등', kind: 'name', text: '등' }, { scene: 2, at: '먼저', kind: 'tag', on: 'first', text: '여기' }]);
  await pages(N, t.narr, async (a, x) => { const mine = x.notes.filter((n) => /^나레이션/.test(n)); assert.equal(mine.length, 2, mine.join(' | ')); for (const w of ['보내기', '여기']) { assert.ok(mine.some((n) => n.includes(w)), w); assert.equal(await label(x, w), null); } });
});
