// 카드 일곱 장(1080×1350)의 화면을 만든다. card(글) → { html, pages: [{ n, moves }], photo }
const fs = require('fs'), path = require('path'), C = require('./tokens.js'), css = require('./style.js'), { pick, photoOf, file, T } = require('./pick.js'), { SCENE, plate } = require('./plates.js');
const SEC = 5; // 움직이는 장의 길이(초)
const esc = (v) => T(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const no = (v) => /^(false|0|no|off)$/i.test(T(v));
// 줄을 긋는 옛 습관에서 '금지'는 뺀다. '러닝 금지'에 줄을 그으면 뛰라는 말이 된다
const habit = (v) => T(v).replace(/\s*(금지|중단)$/, '');
const sentence = (v) => T(v).split(/(?<=[.!?])\s/)[0];

const glow = (x, y, w = 760, h = 640) => `<div class="glow" style="background:radial-gradient(ellipse ${w}px ${h}px at ${x}px ${y}px,${C.glow} 0%,${C.deep} 45%,${C.ground} 100%)"></div>`;
// 마지막 장의 저장하라는 말. 글이 적은 말(save_note)에 '저장'이 없으면 앞에 붙이고, 비었거나 한 줄에 안 들어가면 늘 쓰던 말을 쓴다
const saveLine = (v) => { const t = sentence(v), u = !t || /저장/.test(t) ? t : '저장해 두고 ' + t; return u && u.length <= 34 ? u : '운동 전 꺼내 보려면 저장'; };
const foot = (a, b = '') => `<div class="foot"><span>${a}</span><span>${b}</span></div>`;
const lines = (tag, a, b, { px, min, max = 912, keep = false } = {}) => `<${tag} data-fit="${max},${min}" style="font-size:${px}px"><span class="l1">${esc(a)}</span><span class="${keep ? '' : 'key '}l2">${esc(b)}</span></${tag}>`;

// 사진: 정해 둔 점을 가운데에 놓고 푸른 막을 씌운다. 위아래는 바탕색으로 잠긴다
// 사진과 푸른빛(crop)은 바탕색 막(veil)보다 2px 먼저 끝낸다. 같은 줄에서 끝나면, 커졌다 작아지는 동안 끝이 막 밖으로 새서 제목 위에 옅은 선이 떨린다
function place(x, h) { const p = photoOf(x), k = p.focus ? h / p.h : 0, left = p.focus ? Math.round(Math.min(0, Math.max(1080 - p.w * k, 540 - p.focus[0] * k))) : 0; return { p, left, at: ([a, b]) => [Math.round(left + a * k), Math.round(b * k)] }; }
// 밝기는 사진마다 정해 둔 값(dim)에 light를 곱한다. 음식처럼 색이 살아야 하는 사진(sat)은 푸른 막도 옅게 씌운다
function photo(x, { h = 850, box = 800, top = -20, at = 0, light = 1, sat = .6, veil }) {
  const { p, left } = place(x, h);
  return `<div class="photo" style="top:${at}px;width:1080px;height:${box}px"><div class="crop${p.sat ? ' warm' : ''}"><img class="shot" src="${p.src}" alt="" style="${p.focus ? `height:${h}px` : `width:1080px;height:${h}px;object-fit:cover`};left:${left}px;top:${top}px;filter:saturate(${p.sat || sat}) brightness(${+(p.dim * light).toFixed(2)}) contrast(1.12)"></div><div class="veil" style="background:${veil}"></div></div>`;
}
// 인스타 프로필 화면은 릴스 표지의 위아래를 240px씩 잘라 가운데(3:4)만 보여 준다. 사진의 중요한 것(focus의 세로)이 그 안에 오게 사진을 내리고, 빈 위쪽은 바탕색에서 서서히 밝아지게 한다
const lower = (x, h) => { const p = photoOf(x); return p.focus && !p.marks ? Math.max(0, Math.min(200, Math.round(560 - p.focus[1] * h / p.h))) : 0; };
const rise = (y) => (y ? `linear-gradient(${C.ground} ${y}px,${C.ground}f2 ${y + 30}px,${C.ground}cc ${y + 72}px,${C.ground}80 ${y + 122}px,${C.ground}33 ${y + 178}px,${C.ground}00 ${y + 250}px),` : '');
const down = (from, to, soft = '33') => `linear-gradient(${C.ground}${soft},${C.ground}00 30%,${C.ground}00 ${from}%,${C.ground} ${to}%)`;

const ring = (cls, [x, y], r, c, o) => `<g class="${cls}"><circle class="wave" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3" opacity="0"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.ground}" fill-opacity="${o}" stroke="${c}" stroke-width="3.5"/>${o ? `<circle cx="${x}" cy="${y}" r="12" fill="${c}"/>` : ''}</g>`;
const flow = (d, a, b) => `<defs><linearGradient id="flow" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" stop-color="${C.pain}"/><stop offset=".5" stop-color="${C.between}"/><stop offset="1" stop-color="${C.accent}"/></linearGradient></defs>
<path class="case" pathLength="100" stroke-dasharray="100 120" d="${d}" fill="none" stroke="${C.ground}" stroke-width="17" stroke-linecap="round" opacity=".72"/><path class="line" pathLength="100" stroke-dasharray="100 100" d="${d}" fill="none" stroke="url(#flow)" stroke-width="5.5" stroke-linecap="round"/>`;
const mark = (x) => `<svg class="mark" width="1080" height="1350" viewBox="0 0 1080 1350" aria-hidden="true">${x}</svg>`;
// 아픈 곳(고리)에서 원인(점)으로 이어지는 선. 원인이 글에 없으면 고리만 둔다
const trace = (a, b, bend = 0) => mark(`${b ? flow(`M${a} C${a[0] + bend} ${a[1] + 150} ${b[0] + bend * .4} ${b[1] - 170} ${b}`, a, b) : ''}${ring('from', a, 42, C.pain, .42)}${b ? ring('to', b, 30, C.accent, .5) : ''}`);
// 사진 속 두 숫자를 잇는 선(체중계 120에서 78로)
function link(x, h, r) { const { p, at } = place(x, h), [a, b] = p.marks.map(at), y = r + 170; return mark(flow(`M${a[0]} ${a[1] + r} C${a[0] + 50} ${a[1] + y} ${b[0] - 50} ${b[1] + y} ${b[0]} ${b[1] + r}`, a, b) + ring('from', a, r, C.pain, 0) + ring('to', b, r, C.accent, 0)); }

// 막대 셋. 낱말이 있으면 낱말을, 없으면 글에 적힌 값과 단위를 적는다
function graph(s, { w, x, y, step, lab, word, h }) {
  const list = (Array.isArray(s.bars) ? s.bars : []).slice(0, 3), val = (b) => Number(b.value) || 0, top = Math.max(Number(s.max_value) || 0, ...list.map(val), 1e-6), dec = Number.isFinite(Number(s.decimals)) && T(s.decimals) !== '' ? Number(s.decimals) : list.some((b) => val(b) % 1) ? 1 : 0, words = list.length && list.every((b) => T(b.word));
  return list.map((b, i) => { const c = [C.accent, C.mid, C.pain][i]; return `<div class="row r${i}" style="left:${x}px;top:${y + i * step}px;width:${w}px;height:${lab + 66}px"><span class="lab" style="font-size:${lab}px">${esc(b.label)}</span><span class="word" style="font-size:${word}px;color:${c}">${esc(words ? b.word : val(b).toFixed(dec) + T(s.unit))}</span><i class="rail"></i><i class="bar" style="width:${Math.max(24, Math.round(w * val(b) / top))}px;height:${h}px;background:${c}"></i></div>`; }).join('');
}

// 그림에 다 못 담은 것. 결과 목록의 notes로 나가서 텔레그램에 '먼저 볼 곳'으로 적힌다
const left = (d) => { const n = ((d.slide3 || {}).bars || []).length; return n > 3 ? [`3장: 막대가 ${n}개라 앞의 3개만 그렸어요`] : []; };

function card(d) {
  const [s1, s2, s3, s4, s5, s6] = [1, 2, 3, 4, 5, 6].map((i) => d['slide' + i] || {}), { zone, cause, ask, photos } = pick(d), Z = SCENE[zone], pages = [], marks = photos.cover && photoOf(photos.cover).marks;
  const lit = (o) => ({ ...o, tint: (o.tint || []).filter(([c]) => cause || c !== 'cause') });
  const add = (tone, moves, html) => pages.push({ n: pages.length + 1, tone, moves, html });

  // 1 표지. 목·허리 글은 뼈 그림이고, 뼈 그림 표지가 쉬는 동안(photos.cover가 있으면)은 사진이다
  const cv = !photos.cover && plate(Z.cover[0], { ...lit(Z.cover[1]), fade: 'linear-gradient(#000 0 640px,transparent 830px)' });
  add('dark', !no(d.slide1_motion), `${cv ? `<div class="cam" style="transform-origin:${Z.cover[1].to[0]}px ${Z.cover[1].to[1]}px">${glow(...Z.glow)}${cv.html}${trace(cv.at(...Z.ring), cause && cv.at(...Z.dot), Z.bend)}</div>` : `<div class="cam">${photo(photos.cover, { h: 880, box: 850, top: 0, veil: down(50, 97) })}${marks ? link(photos.cover, 880, 66) : ''}</div>`}
<div class="txt" style="bottom:164px">${lines('h1', s1.headline_line1, s1.headline_line2, { px: 120, min: 74, max: 920 })}<p data-lines="2,34" style="margin-top:26px">${esc(s1.subcopy_line1)}</p></div>${foot('@120to78_fit', '9년 차 물리치료사 · 트레이너')}`);

  // 2 현장 이야기
  add('dark', true, `${photo(photos.scene, { light: 1.08, veil: down(45, 96) })}
<div class="txt" style="top:742px">${lines('h2', s2.headline_line1, s2.headline_line2 || `${T(s2.headline_accent)}${s2.headline_line2_tail || ''}`, { px: 88, min: 60 })}<p data-lines="3,34" style="margin-top:30px;max-width:860px">${esc(s2.body_line1 || s2.body_summary)}</p></div>${foot('@120to78_fit')}`);

  // 3 그래프
  const why = /^(이걸|이것|이런|이렇게|그래서|그걸|그러면|그런)/.test(T(s3.body_line2)) || !T(s3.body_line2) ? s3.body_line1 : s3.body_line2, sd = Z && plate('side', { ...Z.side, cls: 'faintink' });
  add('dark', true, `${Z ? `<div class="cam" style="transform-origin:${Z.side.to[0]}px ${Z.side.to[1]}px">${glow(920, zone === 'back' ? 700 : 420, 560, 700)}${sd.html}<svg class="mark" width="1080" height="1350" viewBox="0 0 1080 1350"><g class="from">${(([x, y]) => `<circle class="wave" cx="${x}" cy="${y}" r="58" fill="none" stroke="${C.pain}" stroke-width="3" opacity="0"/>`)(sd.at(...Z.hot))}</g></svg></div>` : glow(760, 860, 820, 560)}
<div class="txt" style="top:116px">${lines('h2', s3.headline_line1, s3.headline_line2, { px: Z ? 84 : 92, min: 58, keep: true })}<p data-lines="${Z ? 3 : 2},34" style="margin-top:28px;max-width:${Z ? 590 : 880}px">${esc(why)}</p></div>${graph(s3, Z ? { w: 560, x: 84, y: 640, step: 168, lab: 38, word: 44, h: 18 } : { w: 912, x: 84, y: 610, step: 184, lab: 44, word: 54, h: 22 })}${foot(esc(s3.safe_zone_label) || '@120to78_fit')}`);

  // 4 바꾸기. 왼쪽이 '하지 말 것'이면 옛 습관에 줄을 긋는다. 왼쪽이 첫 번째 구간인 글('120→98kg' / '98→78kg')은 둘 다 맞는 말이라 줄 없이 나란히 견준다
  const rows = [s4.row_stop, s4.row_core, s4.row_goal], two = T(s4.left_stage) && T(s4.right_stage) && !/avoid|stop|before|지금|피할|피하|하지|말고|이전|예전|그만|금지|나쁜|잘못/i.test(s4.left_stage);
  const duo = () => ['left', 'right'].map((side, k) => `<b class="duo top serif k${k} r0" data-fit="420,38">${esc(s4[side + '_stage'])}</b>${rows.map((r = {}, i) => `<div class="duo k${k} r${i + 1}"><p class="serif" data-lines="2,38">${esc(r[side + '_title'])}</p></div>`).join('')}`).join('');
  const wide = Z ? 600 : 912, swap = two ? duo() : rows.map((r = {}, i) => `<div class="swap w${i}" style="top:${420 + i * 218}px;width:${wide}px"><span class="old" data-fit="${wide - 12},32" style="font-size:44px">${esc(habit(r.left_title))}<i></i><i></i></span><span class="new serif" data-fit="${wide},50" style="font-size:74px">${esc(r.right_title)}</span></div>`).join('');
  add('paper', true, `${Z && !two ? plate('cage', Z.half).html : ''}<div class="txt" style="top:112px">${lines('h2', s4.headline_line1, s4.headline_line2, { px: 88, min: 60 })}</div>${swap}<div class="txt stop"><p data-lines="2,34">${esc(s4.stop_rule)}</p></div>${foot('@120to78_fit')}`);

  // 5 한 문장
  add('dark', true, `${Z ? `<div class="cam" style="transform-origin:560px 760px">${glow(560, 800, 700, 620)}${plate('cage', lit(Z.say)).html}</div>` : photo(photos.say, { h: 960, box: 960, top: 0, at: 390, veil: `linear-gradient(${C.ground},${C.ground}00 42%,${C.ground}00 56%,${C.ground} 97%)` })}
<div class="txt" style="top:116px">${lines('h2', s5.principle_line1, s5.principle_line2, { px: 100, min: 62 })}</div><div class="txt" style="bottom:142px"><p data-lines="2,34">${esc(s5.footer_note)}</p></div>${foot('@120to78_fit')}`);

  // 6 물음. 어깨 높이·앉는 자세를 묻는 글에만 그 그림을 그리고, 나머지는 글로 묻는다
  const fade = (x) => `linear-gradient(transparent 486px,#000 530px 838px,transparent 915px),linear-gradient(90deg,transparent ${x - 236}px,#000 ${x - 196}px ${x + 196}px,transparent ${x + 236}px)`, ink = (x) => `<svg class="mark" width="1080" height="1350" viewBox="0 0 1080 1350">${x}</svg>`, turn = (id, x, y, deg, html) => `<div class="turn" id="${id}" style="transform-origin:${x}px ${y}px;transform:rotate(${deg}deg)">${html}</div>`;
  const chest = (id, x, deg, c) => { const y = 610, f = plate('front', { k: .72, from: [1385, 645], to: [x, y] }), a = f.at(1112, 645), b = f.at(1655, 645); return `<div class="half" style="-webkit-mask-image:${fade(x)};mask-image:${fade(x)};-webkit-mask-composite:source-in;mask-composite:intersect">${turn(id + 't', x, y, deg, f.html)}</div>${ink(`<path d="M${x - 232} ${y}H${x + 232}" stroke="${C.ink}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>`)}${turn(id + 'l', x, y, deg, ink(`<path d="M${a[0]} ${y}H${b[0]}" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="${a[0]}" cy="${y}" r="13" fill="${c}"/><circle cx="${b[0]}" cy="${y}" r="13" fill="${c}"/>`))}`; };
  const sit = (id, x, deg, c) => { const y = 862; return `<div class="half">${turn(id + 't', x, y, deg, plate('side', { k: .3, from: [2120, 3650], to: [x, y], cls: 'deep', clip: [1770, 2110, 2600, 3700], dye: c }).html)}</div>${ink(`<path d="M${x} ${y - 6}V400" stroke="${C.ink}" stroke-opacity=".36" stroke-width="3" stroke-dasharray="2 11" stroke-linecap="round"/><path d="M${x - 190} ${y + 8}H${x + 210}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`)}`; };
  const opt = (x, i, c, t) => `<div class="opt" style="left:${x}px"><b class="serif" style="color:${c}">${i}</b><span>${esc(t)}</span></div>`, say = (y, i, c, t, sub) => `<div class="choice c${i}" style="top:${y}px"><i class="run" style="background:${c}"></i><b class="serif" style="color:${c}">${i}</b><div><span class="big serif" data-fit="700,46" style="font-size:72px">${esc(t)}</span><p data-lines="2,34">${esc(sub)}</p></div></div>`;
  const answer = ask ? `${ask === 'sitting' ? sit('ha', 322, -22, C.paperPain) + sit('hb', 762, 0, C.paperAccent) : chest('ha', 304, -5, C.paperPain) + chest('hb', 776, 0, C.paperAccent)}${opt(84, 1, C.paperPain, s6.opt1_title)}${opt(556, 2, C.paperAccent, s6.opt2_title)}` : say(452, 1, C.paperPain, s6.opt1_title, s6.opt1_sub) + say(776, 2, C.paperAccent, s6.opt2_title, s6.opt2_sub);
  add('paper', true, `<div class="txt" style="top:112px">${lines('h2', s6.question_line1, s6.question_line2, { px: 88, min: 60, keep: true })}</div>${answer}<div class="txt" style="top:1140px"><p data-lines="1,34">${esc(sentence(s6.reply_hint) || '댓글에 1 또는 2만 남겨주세요.')}</p></div>${foot('@120to78_fit')}`);

  // 7 마무리
  if (!no(d.include_back_cover)) add('dark', true, `${photo(photos.end, { h: 830, top: 0, light: .87, sat: .45, veil: down(40, 96, '44') })}
<div class="txt" style="top:700px"><h2 style="font-size:88px"><span>살만 빼는 운동 말고,</span><span class="key l2">몸이 오래 버티는 기준.</span></h2><div class="me">@120to78_fit</div><p style="margin-top:10px">9년 차 물리치료사 · 트레이너가 기록하는<br>관절·운동·식단 기준</p></div>${foot(esc(saveLine(s6.save_note)))}`);

  const own = `#root{width:1080px;height:1350px}h1{line-height:1.25}h2{line-height:1.3}p{font-size:42px;line-height:1.52}
.txt{position:absolute;left:84px;right:72px;z-index:1}.dark .shade::before{content:"";position:absolute;z-index:-1;inset:-170px -84px -170px;background:linear-gradient(${C.ground}00,${C.ground}E6 34%)}.foot{position:absolute;z-index:2;left:84px;right:84px;bottom:72px;display:flex;justify-content:space-between;font-size:34px}.dark .foot{color:${C.faint}}.paper .foot{color:${C.paperFaint}}
.row{position:absolute}.lab{position:absolute;left:0;bottom:44px;line-height:1.16;color:${C.label}}.word{position:absolute;right:0;bottom:40px;line-height:1.1;font-weight:700}.rail{position:absolute;left:0;right:0;bottom:16px;height:2px;background:${C.ivory}30}.bar{position:absolute;left:0;bottom:8px;border-radius:12px}
.swap{position:absolute;left:84px;height:218px;padding-top:30px}.old{position:relative;display:inline-block;white-space:nowrap;color:${C.paperOld}}.old i{position:absolute;left:-6px;right:-6px;top:56%;height:3px;background:${C.paperPain};opacity:.62;border-radius:2px;transform-origin:0 50%}.new{display:block;white-space:nowrap;font-weight:700;line-height:1.35}
.duo{position:absolute;left:84px;width:420px;height:176px;display:flex;align-items:center;border-top:2px solid ${C.ink}2e}.k1{left:576px}.r0{top:396px;height:84px;border:0}.r1{top:490px;border-color:${C.ink}}.r2{top:666px}.r3{top:842px}.top{white-space:nowrap;font-weight:700;font-size:56px;color:${C.paperAccent}}.duo p{font-weight:700;font-size:50px;line-height:1.34;color:${C.ink}}.duo.r1 p{color:${C.paperPainText}}
.stop{bottom:158px;border-top:2px solid ${C.ink}2e;padding-top:26px}.stop p{font-size:38px;color:${C.paperPainText}}
.opt{position:absolute;top:948px;width:440px;display:flex;align-items:baseline;gap:18px;font-size:42px;font-weight:700}.opt b{font-weight:700;font-size:84px;line-height:1}.opt span{text-wrap:balance}
.choice{position:absolute;left:84px;right:84px;height:290px;border-top:2px solid ${C.ink}2e;padding-top:34px;display:flex;gap:44px}.run{position:absolute;left:0;right:0;top:-3px;height:4px;border-radius:2px;transform-origin:0 50%;opacity:0}.choice b{width:118px;transform-origin:44% 62%;font-weight:700;font-size:210px;line-height:.98}.choice div{padding-top:20px}.big{display:block;white-space:nowrap;font-weight:700;line-height:1.3}.choice p{margin-top:10px;font-size:40px}
.me{margin-top:46px;font-weight:700;font-size:60px;letter-spacing:-.02em}`;
  const setup = JSON.stringify({ kind: 'card', zone, ask, cause, trace: Boolean(cv ? cause : marks), sec: SEC, count: pages.length });
  const html = `<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1350"><style>${css}${own}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${pages.length * SEC}" data-fps="30" data-width="1080" data-height="1350">
${pages.map((p) => `<section id="p${p.n}" class="clip page ${p.tone}" data-start="${(p.n - 1) * SEC}" data-duration="${SEC}" data-track-index="0">${p.html}</section>`).join('\n')}
</div>
<script src="${file('assets', 'gsap.min.js')}"></script><script>${fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8')}
start(${setup});</script></body></html>`;
  return { html, sec: SEC, pages: pages.map(({ n, moves }) => ({ n, moves })) };
}
module.exports = { card, left, esc, no, habit, glow, photo, link, trace, lines, down, lower, rise, graph };
