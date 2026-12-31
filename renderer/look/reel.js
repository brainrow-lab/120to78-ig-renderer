// 릴스(1080×1920, 18초). 카드와 같은 그림·글꼴·색을 쓴다. 글은 인스타 단추에 가리지 않는 자리(가로 64~934, 세로 268~1484)에만 둔다
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
const C = require('./tokens.js'), css = require('./style.js'), { pick, photoOf, isStory, file, T } = require('./pick.js'), { SCENE, plate } = require('./plates.js'), { esc, no, habit, glow, photo, link, trace, lines, down, lower, rise, graph, left } = require('./card.js'), story = require('./weight.js'), { ready } = require('./narrate.js'), { shown } = require('./memory.js');
const SEC = 18, FPS = 30, W = 1080, H = 1920;

function reel(d, narr) {
  const [s1, s2, s3, s4] = [1, 2, 3, 4].map((i) => d['slide' + i] || {}), own = isStory(d), { zone, cause, photos } = pick(d), Z = SCENE[zone], R = Z && Z.reel, row = (k) => s4[k] || {};
  const lit = (o) => ({ ...o, tint: (o.tint || []).filter(([c]) => cause || c !== 'cause') }), marks = photos.cover && photoOf(photos.cover).marks, dy = photos.cover ? lower(photos.cover, 1080) : 0;

  // 1 훅: 0.72초까지 멈춘 완성 그림. 표지 사진으로도 쓴다
  const cv = !photos.cover && plate(Z.cover[0], { ...lit(Z.cover[1]), ...R.cover });
  const p1 = `${cv ? `<div class="cam" style="transform-origin:${R.cover.to[0]}px ${R.cover.to[1]}px">${glow(R.cover.to[0], R.cover.to[1] + 60, 820, 900)}${cv.html}${trace(cv.at(...Z.ring), cause && cv.at(...Z.dot), Z.bend)}</div>` : `<div class="cam" style="transform-origin:540px 480px">${photo(photos.cover, { h: 1080, box: 1060, top: dy, light: marks ? 1.29 : 1, veil: rise(dy) + down(56, 98) })}${marks ? link(photos.cover, 1080, 82) : ''}</div>`}
<div class="txt" style="bottom:520px">${lines('h1', s1.headline_line1, s1.headline_line2, { px: 112, min: 70, max: 866 })}<p data-lines="2,38" style="margin-top:26px">${esc(s1.subcopy_line1)}</p></div><div class="who safe">9년 차 물리치료사 · 트레이너</div>`;

  // 2 현장
  const p2 = `${photo(photos.scene, { h: 1160, box: 1120, light: 1.13, veil: down(52, 97) })}
<div class="txt" style="bottom:470px">${lines('h2', s2.headline_line1, s2.headline_line2 || `${T(s2.headline_accent)}${s2.headline_line2_tail || ''}`, { px: 100, min: 64, max: 866 })}<p class="point" data-lines="2,38" style="margin-top:34px">${esc(s2.key_point || s2.body_line1 || s2.body_summary)}</p></div>`;

  // 3 그래프와 한 줄
  const sd = Z && plate('side', { ...Z.side, ...R.side, cls: 'faintink' }), hot = sd && sd.at(...Z.hot);
  const p3 = `${Z ? `<div class="cam" style="transform-origin:${hot[0]}px ${hot[1]}px">${glow(hot[0], hot[1], 640, 820)}${sd.html}<svg class="mark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g class="from"><circle class="wave" cx="${hot[0]}" cy="${hot[1]}" r="66" fill="none" stroke="${C.pain}" stroke-width="3" opacity="0"/></g></svg></div>` : glow(540, 1000, 900, 700)}
<div class="txt" style="top:300px">${lines('h2', s3.headline_line1, s3.headline_line2, { px: 96, min: 62, max: Z ? 700 : 866, keep: true })}</div>${graph(s3, Z ? { w: 560, x: 64, y: 640, step: 184, lab: 40, word: 48, h: 20 } : { w: 866, x: 64, y: 640, step: 190, lab: 46, word: 58, h: 24 })}
<div class="txt" data-box="244" style="bottom:514px;transform-origin:0 100%;${Z ? 'right:420px' : ''}"><p class="punch serif">${esc(d.reel_b3_punch || s3.body_line2 || s3.body_line1)}</p></div><div class="who safe">${esc(s3.safe_zone_label)}</div>`;

  // 4 바꾸기
  const w4 = Z ? 580 : 866, hf = Z && plate('cage', { ...Z.half, ...R.half });
  const p4 = `${Z ? hf.html : ''}<div class="txt" style="top:300px">${lines('h2', s4.headline_line1, s4.headline_line2, { px: 96, min: 62, max: 866 })}</div>
<div class="txt switch" data-box="670" style="top:610px;width:${w4}px;right:auto;transform-origin:0 0"><span class="old" data-fit="${w4 - 12},38" style="font-size:52px">${esc(habit(row('row_stop').left_title))}<i></i><i></i></span><p class="new serif" data-lines="${Z ? 3 : 2},60">${esc(row('row_core').right_title)}</p><p class="sub" data-lines="2,38">${esc(row('row_core').right_sub)}</p><p class="goal serif" data-lines="2,48">${esc(row('row_goal').right_title)}</p></div>
${T(s4.stop_rule) ? `<div class="txt stop" style="bottom:446px"><p data-lines="2,36">${esc(s4.stop_rule)}</p></div>` : ''}`;

  // 5 보내기: 아픈 곳에서 나온 선이 종이비행기로 이어진다. 감량 이야기에서는 지금 몸무게를 먼저 말하고, 선은 그대로 지킨다는 뜻으로 곧게 간다
  const sy = Z && plate('cage', { ...lit(Z.say), ...R.say }), a = Z ? sy.at(...R.from) : [-30, 760], b = [852, Z ? 850 : 640], goal = own ? T(row('row_goal').right_title) : '', send = esc(d.dm_share_cta) || '필요한 사람에게 보내주세요', fly = own ? `M${a[0]},${b[1]}H${b[0]}` : Z ? `M${a} C${a[0] + 40} ${a[1] + 210} ${b[0] - 330} ${b[1] + 150} ${b}` : `M${a} C240 930 560 900 ${b}`;
  const p5 = `${Z ? `<div class="cam" style="transform-origin:${R.say.to[0]}px ${R.say.to[1]}px">${glow(R.say.to[0], R.say.to[1] + 60, 760, 760)}${sy.html}</div>` : photo(photos.end, { h: 1160, box: 1120, light: .92, sat: .45, veil: down(46, 97, '44') })}
<svg class="mark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="case" pathLength="100" stroke-dasharray="100 120" d="${fly}" fill="none" stroke="${C.ground}" stroke-width="17" stroke-linecap="round" opacity=".6"/><path class="fly" pathLength="100" stroke-dasharray="100 100" d="${fly}" fill="none" stroke="${C.accent}" stroke-width="5" stroke-linecap="round"/><g class="plane" transform="translate(${b[0]} ${b[1]})"><circle class="wave" r="62" fill="none" stroke="${C.accent}" stroke-width="3" opacity="0"/><circle r="62" fill="${C.ground}" stroke="${C.accent}" stroke-width="3.5"/><path d="M-27 -3L29 -26L9 29L-3 7Z" fill="${C.accent}"/><path d="M-3 7L29 -26" stroke="${C.ground}" stroke-width="4" stroke-linecap="round"/></g></svg>
<div class="txt" data-box="500" style="top:968px;transform-origin:0 0"><p class="cta serif" data-lines="2,82,3">${esc(goal) || send}</p><p class="end${goal ? ' point' : ''}" data-lines="2,38" style="margin-top:36px">${goal ? send : '살만 빼는 운동 말고, 몸이 오래 버티는 기준.'}</p><div class="me">@120to78_fit</div></div>`;

  const css2 = `#root{width:${W}px;height:${H}px}h1{line-height:1.25}h2{line-height:1.3}p{font-size:46px;line-height:1.5}
.txt{position:absolute;left:64px;right:146px;z-index:1}#p1 .shade::before,#p2 .shade::before{content:"";position:absolute;z-index:-1;inset:-170px -146px -900px -64px;background:linear-gradient(${C.ground}00,${C.ground}E6 230px)}.who{position:absolute;z-index:2;left:64px;top:1428px;font-size:36px;line-height:1.4}.dark .who{color:${C.faint}}
.row{position:absolute}.lab{position:absolute;left:0;bottom:48px;line-height:1.16;color:${C.label}}.word{position:absolute;right:0;bottom:43px;line-height:1.1;font-weight:700}.rail{position:absolute;left:0;right:0;bottom:17px;height:2px;background:${C.ivory}30}.bar{position:absolute;left:0;bottom:8px;border-radius:12px}
.dark p.point{color:${C.ivory}}.dark p.punch{color:${C.ivory};font-size:72px;line-height:1.34;font-weight:600;text-wrap:balance}
.old{position:relative;display:inline-block;white-space:nowrap;color:${C.paperOld}}.old i{position:absolute;left:-6px;right:-6px;top:56%;height:4px;background:${C.paperPain};opacity:.7;border-radius:2px;transform-origin:0 50%}
.paper p.new{margin-top:14px;font-size:92px;line-height:1.28;font-weight:700;color:${C.ink};text-wrap:balance}p.sub{margin-top:20px}.paper p.goal{margin-top:40px;font-size:62px;line-height:1.35;font-weight:700;color:${C.paperAccent};text-wrap:balance}
.stop{border-top:2px solid ${C.ink}2e;padding-top:26px}.paper .stop p{font-size:44px;color:${C.paperPainText}}
.dark p.cta{font-size:104px;line-height:1.28;font-weight:600;color:${C.ivory};text-wrap:balance}.me{margin-top:14px;font-weight:700;font-size:54px;letter-spacing:-.02em}
#scan{position:absolute;left:0;right:0;top:0;height:10px;opacity:0;background:${C.accent};box-shadow:0 0 26px 8px ${C.lit},0 0 130px 46px ${C.lit}66}${own ? story.style : ''}`;
  const setup = JSON.stringify({ kind: 'reel', zone, cause, trace: Boolean(cv ? cause : marks), story: own, sec: SEC }), [m2, m3, m4] = own ? story.scenes(d, photos.scene) : [p2, p3, p4];
  // 나레이션(narr: narrate.js가 만든 시간표와 표시)이 있으면 보충 표시의 모양과 자리를 싣는다. 그리는 일은 marks.js가 브라우저 안에서 한다. 뼈 그림 위의 자리는 여기서 화면 자리로 바꿔 준다
  const at = (o, p) => (Z && Z[p] ? (Array.isArray(Z[p][0]) ? Z[p].map((x) => o.at(...x)) : o.at(...Z[p])) : null), talk = narr && { ...narr, story: own, spots: { stiff: at(sd, 'stiff'), rise: at(sd, 'rise'), lift: at(hf, 'lift'), spine: at(hf, 'spine'), plane: b } };
  const css3 = narr ? `.dark{--p:${C.pain};--a:${C.accent};--g:${C.ground};--hl:${C.lit}2E;--hp:${C.pain}2B}.paper{--p:${C.paperPain};--a:${C.paperAccent};--g:${C.paper};--hl:${C.paperLit}2E;--hp:${C.paperPain}2B}#root{--m:${C.between}}
.xp{color:var(--p)}.xa{color:var(--a)}.paper circle.xa{color:${C.paperLit}}.xb{position:absolute;inset:0}svg.xm{position:absolute;left:0;top:0;overflow:visible}
.xn{position:absolute;transform:translateY(-50%);white-space:nowrap;font-size:42px;line-height:1;letter-spacing:-.01em}.xn b{display:block;font-weight:700;padding:11px 16px 12px;border-radius:10px;background:${C.ground}D9;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,currentColor 34%,transparent);opacity:0}
.xv{position:absolute;left:0;top:0;width:${W}px;height:1120px;background:${C.ground};opacity:0}.xl{position:absolute;left:172px;z-index:1}.xl span{display:block;white-space:nowrap;clip-path:inset(-12% 100% -12% 0%)}
.xl .nm{font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-weight:600;letter-spacing:-.05em;font-size:92px;line-height:1.2;color:${C.ivory}}.xl .sb{margin-top:2px;font-size:46px;line-height:1.4;color:${C.soft}}
.xh{position:absolute;z-index:-1;border-radius:4px;transform-origin:0 50%;transform:scaleX(0);background:var(--hl)}.stop .xh{background:var(--hp)}` : '';
  const html = `<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=${W}, height=${H}"><style>${css}${css2}${css3}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${narr ? narr.total : SEC}" data-fps="${FPS}" data-width="${W}" data-height="${H}">
${[p1, m2, m3, m4, p5].map((h, i) => `<section id="p${i + 1}" class="page ${i === 3 ? 'paper' : 'dark'}">${h}</section>`).join('\n')}
<div id="scan"></div></div>
<script src="${file('assets', 'gsap.min.js')}"></script><script>${fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8')}
start(${setup});</script>${talk ? `<script>${fs.readFileSync(path.join(__dirname, 'marks.js'), 'utf8')}
narrate(${JSON.stringify(talk).replace(/</g, '\\u003c')});</script>` : ''}</body></html>`;
  return { html, sec: narr ? narr.total : SEC };
}

// 나레이션이 붙은 릴스는 늘어난 길이(sec)와 AI 목소리라는 것(ai_voice)을 적는다. 올리는 쪽은 ai_voice를 보고 인스타의 'AI 정보' 표시를 켜야 한다
function reelManifest(d, base, { mb, notes, mood = '', lost = false, sec = SEC, voice = false }) {
  const b = base.replace(/\/+$/, '');
  return { job_id: T(d.job_id), status: 'ok', mode: 'reel', template_version: 'xray_v1', scene: pick(d).zone, photos: shown(d), duration_sec: sec, fps: FPS, slide2_mode: lost ? 'other_photo' : 'photo', bgm_mood: mood, ...(voice ? { ai_voice: true } : {}), video_url: `${b}/reel.mp4`, cover_url: `${b}/reel_cover.jpg`, media_urls: [`${b}/reel.mp4`], media_types: ['VIDEO'], file_size_mb: mb, notes: [...(isStory(d) ? [] : left(d)), ...notes], rendered_at: new Date().toISOString() };
}

// 소리는 renderer/sound.py가 만든다(예전 릴스와 같은 음악과 효과음)
const sound = (out, d) => new Promise((ok, fail) => {
  const p = spawn(process.platform === 'win32' ? 'python' : 'python3', [path.join(__dirname, '..', 'sound.py'), '--out', out, '--pillar', T(d.pillar), ...(no(d.include_bgm) ? ['--no-bgm'] : [])], { stdio: ['ignore', 'pipe', 'inherit'] });
  let mood = ''; p.stdout.on('data', (x) => { mood += x; }); p.on('error', fail); p.on('close', (c) => (c ? fail(new Error('소리를 못 만들었어요: ' + c)) : ok(mood.trim())));
});

async function drawReel(browser, d, dir, base, { jobs = 1, stills = false, lost = false, speak } = {}) {
  const { encoder, open } = require('./render.js'), html = path.join(dir, '..', path.basename(dir) + '-reel.html'), wav = path.join(dir, '..', path.basename(dir) + '.wav');
  // 나레이션(d.narration)이 있으면 소리부터 만든다. 말 길이를 알아야 화면을 늘릴 수 있다. 소리를 못 만들면 narr가 없고, 나레이션 없는 원래 릴스로 그린다
  const talk = stills ? null : await ready(d, path.join(dir, '..', path.basename(dir) + '-voice'), wav, { speak, bgm: !no(d.include_bgm) }), narr = talk && talk.narr; fs.writeFileSync(html, reel(d, narr).html);
  const wait = stills ? null : narr ? talk.mood : sound(wav, d), tabs = await Promise.all(Array.from({ length: stills ? 1 : jobs }, () => open(browser, pathToFileURL(html).href, W, H))), notes = [...tabs[0].notes, ...(talk ? talk.notes : [])];
  const snap = async (t, f) => { await tabs[0].p.evaluate((t) => seek(t), t); await tabs[0].p.screenshot({ path: path.join(dir, f), type: 'jpeg', quality: 94 }); };
  await snap(0, 'reel_cover.jpg'); let mb = 0, mood = '';
  if (stills) for (const t of [1.4, 1.96, 3.1, 4.6, 6.1, 7.05, 7.78, 10, 11.9, 13.8, 15.2, 17.2, 17.77]) await snap(t, `t${String(t.toFixed(2)).padStart(5, '0')}.jpg`);
  else {
    const out = path.join(dir, 'reel.mp4'), N = Math.round((narr ? narr.total : SEC) * FPS), t0 = Date.now(); mood = await wait;
    // 보충 표시의 글자가 다른 글자와 겹치거나 인스타 단추에 가리는 때가 있는지 0.2초마다 훑어서 적는다
    if (narr) { const seen = new Set(); for (let u = 0; u < narr.total; u += .2) for (const x of await tabs[0].p.evaluate((u) => { seek(u); return clash(); }, u)) seen.add(x); notes.push(...seen); }
    // 나레이션 소리는 narrate.js가 크기까지 맞춰 섞어 둔 것이라 그대로 싣는다
    const e = encoder(out, wav, ['-crf', '22', '-maxrate', '6500k', '-bufsize', '13000k', ...(narr ? ['-c:a', 'aac', '-b:a', '192k'] : ['-af', 'highpass=f=32,lowpass=f=11500,volume=6dB,alimiter=limit=0.92:level=disabled', '-c:a', 'aac', '-b:a', '128k']), '-ar', '48000', '-ac', '2']);
    // 여러 화면이 나눠 찍고, 순서대로 붙인다
    for (let i = 0; i < N; i += tabs.length) for (const png of await Promise.all(tabs.slice(0, N - i).map(async (o, k) => { await o.p.evaluate((t) => seek(t), (i + k) / FPS); return o.shot(); }))) await e.write(png);
    await e.end(); mb = Math.round(fs.statSync(out).size / 10485.76) / 100; console.log(`[릴스] ${mb}MB ${((Date.now() - t0) / 1000).toFixed(1)}초`);
  }
  return reelManifest(d, base, { mb, notes, mood, lost, ...(narr ? { sec: Math.round(narr.total * 100) / 100, voice: true } : {}) });
}
module.exports = { reel, reelManifest, drawReel };
