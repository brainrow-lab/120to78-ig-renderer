// 진짜 브라우저로 그려 사진의 끝을 잰다. 사진이 커졌다 작아지는 동안 아래쪽 끝이 막 밖으로 새면, 제목 위에 옅은 선이 떨린다. 브라우저가 없으면 건너뛴다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { DIET, STORY } = require('./post.js'), { card } = require('../card.js'), { reel } = require('../reel.js'), { open } = require('../render.js');
const skip = !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요';
// 어두운 색을 겹칠 때 생기는 반올림(1 안팎)은 봐준다. 고치기 전에는 10~20이었다
const EVEN = 2;
// 찍은 그림의 from줄부터 to줄까지, 줄마다 평균 밝기(0~255)
const rows = (p, png, from, to) => p.evaluate(async ([src, a, b]) => {
  const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = b - a; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, -a);
  const d = g.getImageData(0, 0, c.width, c.height).data, w = c.width * 4; return Array.from({ length: c.height }, (_, y) => { let s = 0; for (let x = 0; x < w; x += 4) s += d[y * w + x] * .3 + d[y * w + x + 1] * .59 + d[y * w + x + 2] * .11; return s / c.width; });
}, ['data:image/png;base64,' + png.toString('base64'), from, to]);

test('2장·5장·7장 사진이 움직여도 사진 끝에 선이 생기지 않는다', { skip }, async () => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-')), found = [];
  try {
    const f = path.join(dir, 'a.html'), c = card(DIET); fs.writeFileSync(f, c.html);
    await Promise.all([2, 5, 7].map(async (n) => {
      const o = await open(b, pathToFileURL(f).href, 1080, 1350);
      // 사진과 막만 남기고 사진 밖을 본다. 사진 안쪽 4px까지 넣는다. 5장은 사진이 화면 아래 끝까지라 위쪽을 본다
      const [from, to] = await o.p.evaluate((k) => { show(k); const p = document.querySelector('#p' + k + ' .photo'); if (!p) throw new Error(k + '장에 사진이 없어요'); for (const e of document.querySelectorAll('#p' + k + ' *')) if (!p.contains(e) && !e.contains(p)) e.style.visibility = 'hidden'; const r = p.getBoundingClientRect(); return r.bottom < 1300 ? [Math.round(r.bottom) - 4, 1310] : [60, Math.round(r.top) + 4]; }, n);
      assert.ok(to - from > 100, n + '장: 볼 줄이 없어요');
      for (const s of [0, .5, 1, 1.4, 1.8, 2.5, 3.2, 3.6, 4.4, 4.9]) { await o.p.evaluate((x) => seek(x), (n - 1) * c.sec + s); const r = await rows(o.p, await o.shot(), from, to), low = Math.min(...r), top = Math.max(...r); if (top - low > EVEN) found.push(`${n}장 ${s}초 ${from + r.indexOf(top)}줄 +${(top - low).toFixed(1)}`); }
      await o.p.close();
    }));
    assert.deepEqual(found, []);
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('사진을 내린 릴스 표지는 위쪽 끝에도 선이 생기지 않는다', { skip }, async () => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-')), found = [];
  try {
    const f = path.join(dir, 'a.html'); fs.writeFileSync(f, reel({ ...DIET, render_mode: 'reel', evidence_photo_url: 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/scene_running_track.jpg' }).html); const o = await open(b, pathToFileURL(f).href, 1080, 1920);
    const top = await o.p.evaluate(() => { show(1); for (const e of document.querySelectorAll('#p1>*:not(.cam),#p1 svg')) e.style.visibility = 'hidden'; return parseInt(document.querySelector('#p1 .cam .shot').style.top, 10); }); assert.ok(top > 60, '내리지 않았어요 ' + top);
    // 위쪽이 밝은 운동장 사진으로 본다. 사진이 시작하는 줄의 앞뒤에서 바로 이웃한 줄끼리 밝기가 튀지 않아야 한다
    for (const s of [0, 1, 1.8, 2.9]) { await o.p.evaluate((x) => seek(x), s); const r = await rows(o.p, await o.shot(), 0, top + 60); for (let i = 1; i < r.length; i++) if (Math.abs(r[i] - r[i - 1]) > EVEN) found.push(`${s}초 ${i}줄 ${(r[i] - r[i - 1]).toFixed(1)}`); }
    await o.p.close(); assert.deepEqual(found, []);
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('표지 사진이 움직여도 사진 아래에 선이 생기지 않는다', { skip }, async (t) => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'));
  try {
    for (const [name, make, d, h, from, times] of [['카드', card, DIET, 1350, 836, [0, .5, .7, 1, 1.4, 1.8, 2.5, 3.6, 4.4, 4.9]], ['릴스', reel, DIET, 1920, 1076, [0, 1, 1.4, 1.8, 2.2, 2.6, 2.9]], ['감량 이야기 릴스', reel, STORY, 1920, 1076, [0, 1, 1.4, 1.8, 2.2, 2.6, 2.9]]]) await t.test(name, async () => {
      const f = path.join(dir, 'a.html'); fs.writeFileSync(f, make(d).html); const o = await open(b, pathToFileURL(f).href, 1080, h), found = [];
      await o.p.evaluate(() => { show(1); for (const e of document.querySelectorAll('#p1>*:not(.cam),#p1 svg')) e.style.visibility = 'hidden'; if (!document.querySelector('#p1 .cam .photo')) throw new Error('표지에 사진이 없어요'); });
      for (const s of times) { await o.p.evaluate((x) => seek(x), s); const r = await rows(o.p, await o.shot(), from, h - 40), low = Math.min(...r), top = Math.max(...r); if (top - low > EVEN) found.push(`${s}초 ${from + r.indexOf(top)}줄 +${(top - low).toFixed(1)}`); }
      await o.p.close(); assert.deepEqual(found, []);
    });
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
