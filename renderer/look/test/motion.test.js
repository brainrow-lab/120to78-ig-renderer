// 진짜 브라우저로 움직임을 본다. 움직인다고 적힌 장은 정말 움직이고, 첫 장면과 끝 장면은 완성된 같은 그림이어야 한다(피드에서 멈춰 보여도 빠진 것이 없고, 되풀이해도 튀지 않는다). 브라우저가 없으면 건너뛴다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { NECK, BACK, DIET, STAGES } = require('./post.js'), { card } = require('../card.js'), { open } = require('../render.js');
const skip = !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요';
// 두 그림에서 눈에 띄게 달라진 점의 몫(0~1). 멈춘 장은 0, 가장 조금 움직이는 장이 .019였다. 끝 장면은 사진이 제자리로 돌아오기 직전이라 .009까지 다르다
const MOVED = .012, SAME = .012;
const differ = (p, a, b) => p.evaluate(async (two) => {
  const [m, n] = await Promise.all(two.map(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 540; c.height = 675; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 540, 675); return g.getImageData(0, 0, 540, 675).data; }));
  let k = 0; for (let i = 0; i < m.length; i += 4) if (Math.abs(m[i] - n[i]) + Math.abs(m[i + 1] - n[i + 1]) + Math.abs(m[i + 2] - n[i + 2]) > 24) k++; return k / (m.length / 4);
}, [a.toString('base64'), b.toString('base64')]);

test('움직이는 장은 정말 움직이고, 첫 장면과 끝 장면이 같다', { skip }, async () => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-')), found = [], seen = [];
  try {
    await Promise.all([['목', NECK], ['허리', BACK], ['식단', DIET], ['구간', STAGES]].map(async ([name, d], k) => {
      const f = path.join(dir, k + '.html'), c = card(d); fs.writeFileSync(f, c.html); const o = await open(b, pathToFileURL(f).href, 1080, 1350);
      for (const { n, moves } of c.pages) {
        const at = async (t) => { await o.p.evaluate(([x, s]) => { show(x); seek(s); }, [n, (n - 1) * c.sec + t]); return o.shot(); }, first = await at(0), mid = []; for (const t of [.7, 1.5, 2.5]) mid.push(await differ(o.p, first, await at(t)));
        const top = Math.max(...mid), end = await differ(o.p, first, await at(c.sec - 1 / 30)); seen.push(`${name} ${n}장 가운데 ${top.toFixed(4)} 끝 ${end.toFixed(4)}`);
        if (moves !== top > MOVED) found.push(`${name} ${n}장: ${moves ? '움직인다고 적혀 있는데 멈춰 있어요' : '움직이는데 멈춘 장으로 적혀 있어요'}(${top.toFixed(4)})`);
        if (end > SAME) found.push(`${name} ${n}장: 끝 장면이 첫 장면과 달라요(${end.toFixed(4)})`);
      }
      // 움직이는 내내(0.1초마다) 사진이 틀을 다 덮고, 2장의 이야기는 읽을 수 있을 만큼 밝다
      found.push(...(await o.p.evaluate(([count, sec]) => {
        const out = new Set(), low = (e) => { let v = 1; for (; e; e = e.parentElement) v *= Number(getComputedStyle(e).opacity); return v; };
        for (let n = 1; n <= count; n++) { show(n); for (let t = 0; t < sec; t += .1) {
          seek((n - 1) * sec + t);
          for (const s of document.querySelectorAll('#p' + n + ' .shot')) { const a = s.getBoundingClientRect(), c = s.closest('.crop').getBoundingClientRect(); if (a.left > c.left + .5 || a.top > c.top + .5 || a.right < c.right - .5 || a.bottom < c.bottom - .5) out.add(n + '장: 사진이 틀을 다 못 덮어요'); }
          if (n === 2 && low(document.querySelector('#p2 .txt p')) < .49) out.add('2장: 이야기가 읽는 중에 꺼져요');
        } }
        return [...out];
      }, [c.pages.length, c.sec])).map((x) => name + ' ' + x));
      await o.p.close();
    }));
    if (process.env.SEE) console.log(seen.sort().join('\n')); assert.deepEqual(found, []);
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
