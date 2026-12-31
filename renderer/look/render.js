// 그리는 기계: node renderer/look/render.js --payload 글.json --out-dir 폴더 --base-url 주소 [--jobs 3] [--stills] [--used photos.json]
// 카드(기본)와 릴스(render_mode: reel)를 그리고, n8n이 읽는 manifest.json을 남긴다. 글꼴이나 그림이 빠지면 깨진 카드를 내보내지 않고 멈춘다
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
const { card, left, no } = require('./card.js'), { pick, idOf, T } = require('./pick.js'), { shown, read } = require('./memory.js');
const FPS = 30, two = (n) => String(n).padStart(2, '0'), name = (p) => `${two(p.n)}.${p.moves ? 'mp4' : 'jpg'}`;

// 저장소에 없는 사진 주소면 받아 온다. 그림이 아니면(로그인 화면 등) 쓰지 않는다
async function readPhoto(url) {
  const u = T(url); if (!u || idOf(u)) return null;
  if (u.startsWith('data:image/')) return { src: u };
  try {
    const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (120to78-ig-renderer)' }, signal: AbortSignal.timeout(20000) }), type = (r.headers.get('content-type') || '').split(';')[0], raw = Buffer.from(await r.arrayBuffer());
    if (r.ok && type.startsWith('image/') && raw.length > 512) return { src: `data:${type};base64,${raw.toString('base64')}` };
    console.log(`[사진] 그림이 아니에요: ${r.status} ${type}`);
  } catch (e) { console.log(`[사진] 못 받았어요: ${e.message}`); }
  return null;
}

function manifest(d, pages, base, { kb, notes, lost = false }) {
  const b = base.replace(/\/+$/, ''), files = pages.map(name);
  return {
    job_id: T(d.job_id), status: 'ok', template_version: 'xray_v1', scene: pick(d).zone, photos: shown(d), slide1_motion: pages[0].moves, slide2_mode: lost ? 'other_photo' : 'photo', include_back_cover: !no(d.include_back_cover), slide_count: files.length,
    media_urls: files.map((f) => `${b}/${f}`), media_types: pages.map((p) => (p.moves ? 'VIDEO' : 'IMAGE')), preview_thumbs: pages.map((p) => `${b}/${two(p.n)}${p.moves ? '_thumb' : ''}.jpg`), file_sizes_kb: kb, notes: [...left(d), ...notes], rendered_at: new Date().toISOString(),
  };
}

// 화면을 한 장씩 찍어 바로 ffmpeg에 흘려 넣는다. 색은 BT.709로 바꿔 적어야 사진 장과 같은 푸른색으로 보인다
function encoder(out, sound, more) {
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', ...(sound ? ['-i', sound] : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000']),
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-g', String(FPS), '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', ...more, '-shortest', '-movflags', '+faststart', '-use_editlist', '0', out], { stdio: ['pipe', 'inherit', 'pipe'] });
  let err = ''; f.stderr.on('data', (x) => { err += x; });
  const done = new Promise((ok, no) => { f.on('error', no); f.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}: ${err.slice(-400)}`)) : ok())); }); f.stdin.on('error', () => {});
  return { write: (b) => new Promise((ok) => { if (f.stdin.write(b)) ok(); else f.stdin.once('drain', ok); }), end: () => { f.stdin.end(); return done; }, done };
}

async function open(browser, url, width, height) {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }), wrong = [];
  p.on('pageerror', (e) => wrong.push(e.message)); await p.goto(url, { waitUntil: 'load', timeout: 60000 });
  const cdp = await p.context().newCDPSession(p), shot = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64'); // 압축을 덜 해서 두 배 빠르다
  const r = await p.evaluate(() => window.ready); if (wrong.length || r.bad.length) throw new Error(`그리기 전에 멈췄어요: ${[...wrong, ...r.bad].join(', ')}`);
  return { p, shot, notes: r.notes };
}

async function draw(browser, d, dir, base, { jobs = 1, stills = false, lost = false } = {}) {
  const c = card(d), html = path.join(dir, 'card.html'); fs.writeFileSync(html, c.html);
  const todo = [...c.pages].sort((a, b) => b.moves - a.moves), kb = {}; let notes = [];
  const worker = async () => {
    const o = await open(browser, pathToFileURL(html).href, 1080, 1350); notes = o.notes;
    for (let x; (x = todo.shift());) {
      const t0 = Date.now(), at = (x.n - 1) * c.sec, out = path.join(dir, stills ? `${two(x.n)}.jpg` : name(x));
      await o.p.evaluate(([n, t]) => { show(n); seek(t); }, [x.n, at]);
      if (!x.moves || stills) await o.p.screenshot({ path: out, type: 'jpeg', quality: 94 });
      else {
        await o.p.screenshot({ path: path.join(dir, `${two(x.n)}_thumb.jpg`), type: 'jpeg', quality: 94 });
        const e = encoder(out, null, ['-crf', '24', '-c:a', 'aac', '-b:a', '128k']), N = c.sec * FPS;
        for (let i = 0; i < N; i++) { await o.p.evaluate((t) => seek(t), at + i / FPS); await e.write(await o.shot()); }
        await e.end();
      }
      kb[path.basename(out)] = Math.round(fs.statSync(out).size / 102.4) / 10; console.log(`[${x.n}장] ${path.basename(out)} ${kb[path.basename(out)]}KB ${((Date.now() - t0) / 1000).toFixed(1)}초`);
    }
    await o.p.close();
  };
  await Promise.all(Array.from({ length: Math.min(jobs, todo.length) }, worker));
  fs.renameSync(html, path.join(path.dirname(dir), path.basename(dir) + '-card.html'));
  return manifest(d, c.pages, base, { kb, notes, lost });
}

async function main(argv) {
  const a = Object.fromEntries(argv.join('\n').split(/\n?--/).filter(Boolean).map((x) => { const [k, ...v] = x.split('\n'); return [k, v.join(' ') || true]; }));
  const d = JSON.parse(fs.readFileSync(a.payload, 'utf8')), dir = path.resolve(a['out-dir']), t0 = Date.now(); fs.mkdirSync(dir, { recursive: true });
  const want = T(d.evidence_photo_url), photo = await readPhoto(want); if (photo) d.photo = photo;
  // 앞선 글들이 쓴 사진(--used). 못 읽어도 그린다. 적힌 사진을 못 받았을 때만 lost다(최근에 써서 다른 것으로 바꾼 것은 아니다)
  d.used = a.used ? read(a.used) : []; const lost = Boolean(want) && !photo && !idOf(want);
  const { chromium } = require('playwright-core'), browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--font-render-hinting=none', '--allow-file-access-from-files', '--force-color-profile=srgb'] });
  try {
    const opt = { jobs: Number(a.jobs) || 1, stills: Boolean(a.stills), lost }, base = a['base-url'] || 'https://brainrow-lab.github.io/120to78-ig-renderer/jobs/sample';
    const m = await (/^reel$/i.test(T(d.render_mode || d.mode)) ? require('./reel.js').drawReel : draw)(browser, d, dir, base, opt);
    m.elapsed_sec = Math.round((Date.now() - t0) / 100) / 10; fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(m, null, 2)); console.log(JSON.stringify(m, null, 2));
  } finally { await browser.close(); }
}
module.exports = { manifest, readPhoto, encoder, open, FPS };
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error('못 그렸어요:', e.message); process.exit(1); });
