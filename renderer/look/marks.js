// 브라우저 안에서 돈다(나레이션이 있는 릴스만): 말 길이에 맞춰 시간을 늘리고, 말하는 낱말에 맞춰 보충 표시를 얹는다
// 표시는 새로 얹기만 한다. 원래 움직임(page.js)이 다루는 것은 건드리지 않는다. 색은 reel.js가 적어 둔 색 이름(--p 아픈 곳, --a 원인, --g 바탕)만 쓴다
function narrate(n) {
  const base = window.seek, own = gsap.timeline({ paused: true }); let now = 0;
  // 영상의 때를 원래 릴스의 때로 바꾼다(narrate.js의 time과 같은 꺾은선)
  const walk = (u) => { const m = n.map, i = m.findIndex((p) => p[0] >= u); if (i < 1) return m.at(i)[1]; const a = m[i - 1], b = m[i]; return a[1] + (u - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
  window.seek = (u) => { now = u; base(walk(u)); own.seek(u, true); };
  window.clash = () => clashes(n, now);
  // 글자 맞추기(page.js의 check)가 끝난 자리를 보고 표시를 놓는다
  window.ready = window.ready.then((r) => ({ bad: r.bad, notes: [...r.notes, ...marks(n, own)] }));
}

function marks(n, tl) {
  const q = (s) => document.querySelector(s), num = (e, k) => Number(e.getAttribute(k)), notes = [], S = n.spots || {}; let id = 0;
  const lost = (m, why) => notes.push(`나레이션 ${m.scene}장면: ${why}(${m.text || m.kind + (m.on ? ' ' + m.on : '')})`), of = (s, k) => n.marks.filter((m) => m.scene === s && (!k || m.kind === k));
  const ft = (e, a, b, at) => tl.fromTo(e, a, { immediateRender: false, ...b }, at), add = (parent, html) => { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; };
  const HIDE = 'inset(-12% 100% -12% 0%)', SHOW = 'inset(-12% -4% -12% 0%)';
  // 장면마다 표시를 얹을 판 하나. 카메라가 움직이는 장면(1·3)은 카메라 안에 둬서 그림과 함께 움직인다
  const layers = {}, layer = (s, under = '') => layers[s] || (layers[s] = (() => { const box = add(((s === 1 || s === 3) && q(`#p${s} .cam`)) || q('#p' + s), `<div class="xb">${under}</div>`); return { box, svg: add(box, '<svg class="xm" width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden="true"></svg>') }; })());
  const draw = (L, html) => { L.svg.insertAdjacentHTML('beforeend', html); return L.svg.lastElementChild; };
  // 표지와 같은 고리·점·선: 붉은 고리는 아픈 곳, 푸른 점은 원인
  const ring = ([x, y], r, tone, o, dot) => `<g class="${tone}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" style="fill:var(--g)" fill-opacity="${o}" stroke="currentColor" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="${dot}" fill="currentColor"/></g>`;
  const wave = ([x, y], r, tone) => `<circle class="${tone}" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="3" opacity="0"/>`;
  const path = (d, w, how, gap = 100) => `<path d="${d}" pathLength="100" stroke-dasharray="100 ${gap}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0" ${how}/>`;
  // 선은 바탕색 테두리를 먼저 깔고 그 위에 긋는다. 그림 위에서도 또렷하다
  const line = (L, d, color, w, cw, at, dur, co = .72, ease = 'power2.inOut') => { const c = draw(L, path(d, cw, 'style="stroke:var(--g)"', 120)), l = draw(L, path(d, w, color.startsWith('url') ? `stroke="${color}"` : `class="${color}" stroke="currentColor"`)); ft(c, { opacity: co, strokeDashoffset: 100 }, { opacity: co, strokeDashoffset: 0, duration: dur, ease }, at); ft(l, { opacity: 1, strokeDashoffset: 100 }, { opacity: 1, strokeDashoffset: 0, duration: dur, ease }, at); return l; };
  const blend = (L, a, b) => { const k = 'xg' + id++; draw(L, `<defs><linearGradient id="${k}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" style="stop-color:var(--a)"/><stop offset=".5" style="stop-color:var(--m)"/><stop offset="1" style="stop-color:var(--p)"/></linearGradient></defs>`); return `url(#${k})`; };
  const pop = (e, at) => ft(e, { opacity: 0, scale: .5, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' }, at);
  const ripple = (L, p, at) => { const e = draw(L, wave(p.at, p.r, p.tone)); ft(e, { attr: { r: p.r }, opacity: .85 }, { attr: { r: p.r * p.grow }, opacity: 0, duration: 1.05, ease: 'power2.out' }, at); };
  const wipe = (e, at, d = .5) => ft(e, { clipPath: HIDE }, { clipPath: SHOW, duration: d, ease: 'power2.out' }, at);
  const words = (e, text, u) => { e.textContent = text; e.dataset.u = u; return e; };
  // 이름표: 자리에서 가는 선이 나오고 그 끝에 글자가 선다. 제 쪽(side)에 들어갈 자리가 없으면 반대쪽에 선다
  const tag = (L, m, p) => { const e = words(add(L.box, `<div class="xn ${p.tone}"><b></b></div>`).firstChild, m.text, m.u), [x, y] = p.at, need = p.r + 18 + p.reach + e.offsetWidth, fits = (k) => (k < 0 ? x - need >= 64 : x + need <= 934);
    const s0 = p.side === 'L' ? -1 : 1, s = fits(s0) || !fits(-s0) ? s0 : -s0, a = x + s * (p.r + 8), b = a + s * p.reach; e.parentNode.style.cssText = `top:${y}px;${s < 0 ? `right:${1080 - b + 10}px` : `left:${b + 10}px`}`;
    line(L, `M${a} ${y}L${b} ${y}`, p.tone, 2.5, 9, m.u, .3, .7, 'power2.out'); ft(e, { opacity: 0, x: -s * 14 }, { opacity: 1, x: 0, duration: .4, ease: 'power2.out' }, m.u + .16); };
  // 자리에 붙는 표시(이름표·번지는 고리)를 놓는다. 그림에 그 자리가 없으면 빼고 적는다
  const onSpots = (s, spots) => { for (const m of n.marks.filter((x) => x.scene === s && (x.kind === 'tag' || x.kind === 'pulse'))) { const p = spots[m.on]; if (!p || (m.kind === 'tag' && !p.side)) { lost(m, p ? '이 자리에는 이름표를 붙일 수 없어서 뺐어요' : '놓을 자리가 없어서 표시를 뺐어요'); continue; } if (m.kind === 'tag') tag(layer(s), m, p); else ripple(layer(s), p, m.u); } };
  const first = (list) => Math.min(...list.map((m) => m.u));

  // 1 표지: 이미 있는 고리(아픈 곳)와 점(원인)에 이름을 붙인다. 끝에서 표지로 돌아오기 전에 치운다
  { const spots = {}, see = (k, sel, more) => { const e = q(sel); if (e) spots[k] = { at: [num(e, 'cx'), num(e, 'cy')], r: num(e, 'r'), reach: 42, ...more }; };
    see('ache', '#p1 .mark .from circle:nth-of-type(2)', { side: 'L', tone: 'xp', grow: 2.5 }); see('cause', '#p1 .mark .to circle:nth-of-type(2)', { side: 'R', tone: 'xa', grow: 3.2 });
    onSpots(1, spots); if (layers[1]) tl.set(layers[1].box, { autoAlpha: 0 }, n.at[1] + .45); }

  // 2 현장: 사진이 어두워지고, 말하는 순서대로 이름 둘이 아래에서 위로 놓인다(첫째는 원인, 둘째는 아픈 곳)
  { const names = of(2, 'name').sort((a, b) => a.n - b.n), X = 104, Y = [770, 450], spots = {};
    if (n.story) names.splice(0).forEach((m) => lost(m, '감량 이야기 장면에는 이름표를 놓지 않아요'));
    // 사진은 첫 이름이 나오기 0.6초 전부터 어두워진다(장면이 열리기 전으로 넘어가지는 않는다)
    if (names.length) ft(layer(2, '<div class="xv"></div>').box.firstChild, { opacity: 0 }, { opacity: .6, duration: .6, ease: 'power1.out' }, Math.max(n.at[1], first(names) - .6));
    names.forEach((m) => { const L = layer(2), y = Y[m.n], p = spots[m.n ? 'second' : 'first'] = { at: [X, y], r: m.n ? 28 : 22, tone: m.n ? 'xp' : 'xa', grow: m.n ? 2.4 : 2.8 };
      if (m.n) line(L, `M${X} ${Y[0] - 24}L${X} ${y + 30}`, blend(L, [X, Y[0]], [X, y]), 5.5, 17, m.u - .32, .5);
      pop(draw(L, ring(p.at, p.r, p.tone, m.n ? .42 : .5, m.n ? 11 : 10)), m.u);
      const e = add(L.box, `<div class="xl" style="top:${y - 55}px"><span class="nm"></span><span class="sb"></span></div>`); wipe(words(e.firstChild, m.text, m.u), m.u + .05); if (m.sub) wipe(words(e.lastChild, m.sub, m.v), m.v); });
    onSpots(2, spots); }

  // 3 그래프: 등뼈 위에서 굳은 곳(점) → 선이 올라가고 → 아픈 곳(고리)에 무리가 몰린다
  { const w = q('#p3 .mark .from .wave'), spots = {}, flows = of(3, 'flow');
    if (w) spots.hot = { at: [num(w, 'cx'), num(w, 'cy')], r: 34, side: 'L', reach: 50, tone: 'xp', grow: 2.6, o: .42, dot: 11 };
    if (w && S.stiff) spots.stiff = { at: S.stiff, r: 24, side: 'L', reach: 14, tone: 'xa', grow: 2.6, o: .5, dot: 10 };
    const T = spots.stiff, H = spots.hot, ok = T && H && S.rise ? flows : []; if (!ok.length) flows.forEach((m) => lost(m, '놓을 자리가 없어서 표시를 뺐어요'));
    // 선이 먼저 깔리고 그 위에 점과 고리가 선다
    for (const m of ok) line(layer(3), `M${T.at[0]} ${T.at[1] - 28}C${S.rise[0]} ${S.rise[1]} ${H.at[0]} ${H.at[1] + 38}`, blend(layer(3), T.at, H.at), 5.5, 17, m.u, .7);
    for (const [k, p] of Object.entries(spots)) { const mine = of(3).filter((m) => m.on === k && (m.kind === 'tag' || m.kind === 'pulse')), when = [...mine.map((m) => m.u), ...ok.map((m) => m.u + (k === 'hot' ? .6 : 0))]; if (when.length) pop(draw(layer(3), ring(p.at, p.r, p.tone, p.o, p.dot)), Math.min(...when)); }
    onSpots(3, spots); }

  // 4 바꾸기: 가슴을 여는 화살표와 등뼈의 고리
  { const spots = S.spine ? { spine: { at: S.spine, r: 26, tone: 'xa', grow: 3 } } : {};
    for (const m of of(4, 'lift')) { if (!S.lift) { lost(m, '놓을 자리가 없어서 표시를 뺐어요'); continue; }
      const L = layer(4), [a, b, c, d] = S.lift, l = line(L, `M${a}C${b} ${c} ${d}`, 'xa', 7, 19, m.u, .7, .8), len = l.getTotalLength(), e = l.getPointAtLength(len), e0 = l.getPointAtLength(len - 3), head = (w, how) => `<path d="M-26 -17L0 0L-26 17" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${how}/>`;
      ft(draw(L, `<g class="xa" transform="translate(${e.x} ${e.y}) rotate(${Math.atan2(e.y - e0.y, e.x - e0.x) * 180 / Math.PI})" opacity="0">${head(19, 'style="stroke:var(--g)" opacity=".72"')}${head(7, 'stroke="currentColor"')}</g>`), { opacity: 0 }, { opacity: 1, duration: .15 }, m.u + .58); }
    onSpots(4, spots); }

  // 5 보내기: 종이비행기가 한 번 더 울린다
  onSpots(5, S.plane ? { plane: { at: S.plane, r: 62, tone: 'xa', grow: 2.4 } } : {});

  // 밑줄: 화면에 이미 있는 글에 형광펜처럼 긋는다. 줄이 바뀌면 줄마다 이어서 긋는다
  for (const m of n.marks.filter((x) => x.kind === 'mark')) {
    const walker = document.createTreeWalker(q('#p' + m.scene), NodeFilter.SHOW_TEXT); let r = null;
    for (let x; !r && (x = walker.nextNode());) { const i = x.nodeValue.indexOf(m.text); if (i >= 0 && x.parentElement.closest('.txt') && !x.parentElement.closest('.xb')) { r = document.createRange(); r.setStart(x, i); r.setEnd(x, i + m.text.length); } }
    if (!r) { lost(m, '화면에 그 글이 없어서 밑줄을 못 그었어요'); continue; }
    const cont = r.startContainer.parentElement.closest('.txt'), cr = cont.getBoundingClientRect(), k = cr.width / cont.offsetWidth, rows = [];
    for (const b of r.getClientRects()) { const last = rows.at(-1); if (last && Math.abs(last.top - b.top) < 6) { last.left = Math.min(last.left, b.left); last.right = Math.max(last.right, b.right); } else rows.push({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }); }
    rows.forEach((b, i) => ft(add(cont, `<i class="xh" style="left:${(b.left - cr.left) / k - 8}px;top:${(b.top - cr.top + (b.bottom - b.top) * .5) / k}px;width:${(b.right - b.left) / k + 16}px;height:${(b.bottom - b.top) * .44 / k}px"></i>`), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.out' }, m.u + i * .3));
  }
  // 글꼴에 없는 글자(page.js와 같은 방법)
  const c = document.createElement('canvas').getContext('2d'), wide = (f, x) => { c.font = f; return c.measureText(x).width; }, miss = [...new Set(n.marks.map((m) => m.text + m.sub).join(''))].filter((x) => x.trim() && wide('40px "Wanted Sans",monospace', x) !== wide('40px "Wanted Sans",serif', x)); if (miss.length) notes.push(`나레이션: 글꼴에 없는 글자: ${miss.join(' ')}`);
  tl.set({}, {}, n.total); return notes;
}

// 지금 보이는 표시 글자가 인스타 단추에 가리는 자리로 나갔는지, 원래 글자와 겹치거나 같은 줄에서 바짝(24px 안) 붙는지. 그리기 전에 처음부터 끝까지 훑어서 notes에 적는다
function clashes(n, u) {
  const i = n.at.findIndex((a, k) => k < 5 && u < n.at[k + 1]), sec = document.querySelector('#p' + (i + 1)), out = []; if (!sec) return out;
  const rect = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, dim = (e) => { for (let x = e; x && x !== sec.parentNode; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < .15) return true; } return false; };
  const mine = [...sec.querySelectorAll('.xb [data-u]')].filter((e) => Number(e.dataset.u) <= u && !dim(e)), theirs = [...sec.querySelectorAll('*')].filter((e) => !e.closest('.xb') && [...e.childNodes].some((x) => x.nodeType === 3 && x.nodeValue.trim()) && !dim(e));
  for (const a of mine) { const A = a.matches('b') ? a.getBoundingClientRect() : rect(a), t = a.textContent.slice(0, 14);
    if (A.left < 60 || A.right > 938 || A.top < 262 || A.bottom > 1490) out.push(`${i + 1}장: 보충 표시가 끝에 닿아요(${t})`);
    for (const b of theirs) { const B = rect(b), gap = Math.max(A.left - B.right, B.left - A.right); if (!B.width || A.top >= B.bottom - 2 || B.top >= A.bottom - 2 || gap >= 24) continue; out.push(`${i + 1}장: 보충 표시가 글자${gap < -2 ? '와 겹쳐요' : '에 너무 붙어요'}(${t} / ${b.textContent.trim().slice(0, 14)})`); } }
  return out;
}
