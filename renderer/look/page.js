// 브라우저 안에서 돈다: 글자를 자리에 맞추고(fit), 움직임을 만들고(motion), 깨진 곳을 찾는다(ready)
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const size = (e) => parseFloat(getComputedStyle(e).fontSize);
const box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
function start(o) {
  const main = motion(o), root = document.getElementById('root'); window.__timelines = { main };
  window.show = (n) => { $$('.page').forEach((e) => { e.style.display = !n || e.id === 'p' + n ? '' : 'none'; }); };
  window.seek = (t) => { main.seek(t, true); };
  window.ready = check(o);
}
async function check(o) {
  const bad = [], notes = [], words = $$('#root *').filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())), text = [...new Set(words.map((e) => e.textContent).join(''))].join('');
  for (const f of ['600 80px "Noto Serif KR"', '700 80px "Noto Serif KR"', '500 40px "Wanted Sans"', '700 40px "Wanted Sans"']) { const got = await document.fonts.load(f, text).catch(() => []); if (!got.length || got.some((x) => x.status !== 'loaded')) bad.push('글꼴 ' + f); }
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode().catch(() => bad.push('그림 ' + String(i.src).slice(0, 80).split('/').pop()))));
  // 글꼴에 없는 글자는 뒤에 세운 글꼴에 따라 너비가 달라진다
  const c = document.createElement('canvas').getContext('2d'), w = (f, x) => { c.font = f; return c.measureText(x).width; };
  const lost = [...text].filter((x) => x.trim() && w('40px "Wanted Sans",monospace', x) !== w('40px "Wanted Sans",serif', x)); if (lost.length) notes.push(`글꼴에 없는 글자: ${lost.join(' ')}`);
  const page = (e) => (e.closest('.page') || {}).id?.slice(1), say = (e) => e.textContent.trim().slice(0, 14);
  // 한 줄 글: 넘치면 줄이고, 가장 작은 크기로도 넘치면 두 줄로 나눈다
  for (const e of $$('[data-fit]')) { const [max, min] = e.dataset.fit.split(',').map(Number), rows = $$(':scope>span', e), wide = () => Math.max(...(rows.length ? rows : [e]).map((x) => box(x).width)), now = wide(), px = size(e); if (now <= max) continue; const to = Math.floor(px * max / now); e.style.fontSize = Math.max(to, min) + 'px'; if (to < min) { e.classList.add('wrap'); e.style.maxWidth = max + 'px'; e.closest('.txt')?.classList.add('shade'); notes.push(`${page(e)}장: 제목이 길어 줄을 나눴어요(${say(e)}…)`); } }
  // 여러 줄 글: 정한 줄 수를 넘으면 줄인다("줄 수,가장 작은 크기,그래도 넘칠 때 봐주는 줄 수")
  for (const e of $$('[data-lines]')) { let [n, min, more = n] = e.dataset.lines.split(',').map(Number); const rows = () => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); while (e.textContent.trim() && rows() > n && size(e) > min) e.style.fontSize = size(e) - 1 + 'px'; n = more; if (e.textContent.trim() && rows() > n) notes.push(`${page(e)}장: 글이 ${n}줄을 넘어요(${say(e)}…)`); }
  // 정한 높이를 넘는 글 묶음은 통째로 줄인다. 줄인 만큼 폭을 넓혀 글이 다시 흐르게 한다
  for (const e of $$('[data-box]')) { const max = Number(e.dataset.box), w = e.clientWidth; let k = 1; while (e.offsetHeight * k > max && k > .62) { k -= .02; e.style.right = 'auto'; e.style.width = w / k + 'px'; e.style.transform = `scale(${k.toFixed(2)})`; } }
  // 바꾸기 표: 글이 길어 자리가 모자라면 세 줄을 고르게 다시 놓는다
  const stop = document.querySelector('.stop'), swaps = $$('.swap');
  if (stop && swaps.length === 3) {
    const at = swaps.map((e) => { const a = e.querySelector('.old').getBoundingClientRect().top, b = e.querySelector('.new').getBoundingClientRect().bottom; return { a, h: b - a }; }), end = stop.getBoundingClientRect().top - 34;
    if (at[2].a + at[2].h > end || at.some((x) => x.h > 190)) { const gap = Math.min(44, (end - at[0].a - at[0].h - at[1].h - at[2].h) / 2); let y = at[0].a; swaps.forEach((e, i) => { e.style.top = parseFloat(e.style.top) + y - at[i].a + 'px'; y += at[i].h + gap; }); }
  }
  // 막대 이름이 낱말과 부딪히면 줄이고, 그래도 넘치면 두 줄로 쓴다
  for (const r of $$('.row')) { const a = r.querySelector('.lab'), room = r.clientWidth - box(r.querySelector('.word')).width - 26; a.style.whiteSpace = 'nowrap'; while (box(a).width > room && size(a) > 32) a.style.fontSize = size(a) - 1 + 'px'; if (box(a).width > room) { a.style.whiteSpace = 'normal'; a.style.width = room + 'px'; a.style.textWrap = 'balance'; } }
  // 겹치거나 화면 끝에 닿은 글자 찾기
  const R = document.getElementById('root').getBoundingClientRect(), safe = o.kind === 'reel' ? [60, 262, 938, 1490] : [60, 60, 1026, 1300];
  for (const p of $$('.page')) {
    const list = words.filter((e) => p.contains(e) && e.closest('.foot,.txt,.row,.swap,.duo,.opt,.choice,.safe')).flatMap((e) => { const s = size(e); return [...e.childNodes].filter((n) => n.nodeType === 3).flatMap((n) => { const r = document.createRange(); r.selectNode(n); return [...r.getClientRects()]; }).filter((r) => r.width > 2).map((r) => { const m = (r.top + r.bottom) / 2; return { e, l: r.left - R.left, r: r.right - R.left, t: m - s * .46 - R.top, b: m + s * .46 - R.top }; }); });
    for (const a of list) if (a.l < safe[0] || a.r > safe[2] || a.t < safe[1] || a.b > safe[3]) notes.push(`${p.id.slice(1)}장: 글자가 끝에 닿아요(${say(a.e)})`);
    list.forEach((a, i) => list.slice(i + 1).forEach((b) => { if (a.e !== b.e && !a.e.contains(b.e) && !b.e.contains(a.e) && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -6) notes.push(`${p.id.slice(1)}장: 글자가 ${Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2 ? '겹쳐요' : '붙어요'}(${say(a.e)} / ${say(b.e)})`); }));
  }
  return { bad, notes: [...new Set(notes)] };
}

// 고리에서 번지는 물결
const ripple = (from, q, k, t) => { const e = document.querySelector(q), r = e ? Number(e.getAttribute('r')) : 0; if (e) from(e, { attr: { r }, opacity: .85 }, { attr: { r: r * k }, opacity: 0, duration: 1.05, ease: 'power2.out' }, t); };

// 쪽마다 5초. 첫 장면은 언제나 다 보이는 상태(피드에서 멈춰 보여도 완성된 그림)이고, 끝도 같아서 되풀이해도 튀지 않는다
function motion(o) {
  gsap.config({ nullTargetWarn: false });
  const main = gsap.timeline({ paused: true });
  if (o.kind === 'reel') return reelMotion(main, o);
  let a = 0; const to = (q, v, t) => main.to(q, v, a + t), from = (q, x, v, t) => main.fromTo(q, x, { immediateRender: false, ...v }, a + t);
  const wave = (q, k, t) => ripple(from, q, k, t), breathe = (q, s) => from(q, { scale: 1 }, { scale: s, duration: 2.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
  const relight = (p, dim, out, back) => { to(p + ' .l2', { opacity: dim, duration: .4 }, out); to(p + ' .l2', { opacity: 1, duration: .7, ease: 'power2.out' }, back); };
  // 1 표지: 아픈 곳이 뛰고 → 선이 원인으로 내려가고 → 원인과 둘째 줄에 불
  breathe('#p1 .cam', 1.035);
  if (o.trace) {
    to('#p1 .line,#p1 .case,#p1 .to', { opacity: 0, duration: .3 }, .3); to('#p1 .tint.cause', { opacity: 0, duration: .4 }, .3); relight('#p1', .3, .3, 2.05);
    from('#p1 .line', { opacity: 1, strokeDashoffset: 100 }, { opacity: 1, strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 1.05); from('#p1 .case', { opacity: .72, strokeDashoffset: 100 }, { opacity: .72, strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 1.05);
    to('#p1 .to', { opacity: 1, duration: .25 }, 1.95); wave('#p1 .to .wave', o.zone === 'photo' ? 1.7 : 3.2, 2.05); to('#p1 .tint.cause', { opacity: .95, duration: .8, ease: 'power2.out' }, 2);
  } else relight('#p1', .3, .3, 1.5);
  wave('#p1 .from .wave', o.zone === 'photo' ? 1.7 : 2.5, .4); to('#p1 .tint.ache', { opacity: .45, duration: .35 }, .3); to('#p1 .tint.ache', { opacity: 1, duration: .5 }, .65); to('#p1 .tint.ache', { opacity: .95, duration: .3 }, 4.4);
  // 2 현장 이야기: 카메라가 사진으로 천천히 다가가고, 제목에서 이야기로 불이 옮겨 간다. 읽는 중에 꺼지지 않게 이야기는 반만 어두워진다
  a = o.sec; from('#p2 .shot', { scale: 1, x: 0 }, { scale: 1.07, x: -26, duration: 2.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0); relight('#p2', .3, .25, 1.05);
  to('#p2 .txt p', { opacity: .5, duration: .4 }, .25); to('#p2 .txt p', { opacity: 1, duration: .8, ease: 'power2.out' }, 1.85);
  // 3 그래프: 막대가 하나씩 자라고, 마지막 막대와 함께 아픈 곳이 붉어진다
  a = 2 * o.sec; breathe('#p3 .cam', 1.03);
  to('#p3 .bar', { width: 0, duration: .4, ease: 'power2.in' }, .2); to('#p3 .word', { opacity: 0, duration: .25 }, .2); to('#p3 .tint.ache', { opacity: 0, duration: .4 }, .2);
  [[.85, .6], [1.5, .75], [2.35, 1.25]].forEach(([t, d], i) => { const b = document.querySelector(`#p3 .r${i} .bar`); if (!b) return; to(b, { width: b.style.width, duration: d, ease: i === 2 ? 'power3.inOut' : 'power2.out' }, t); to(`#p3 .r${i} .word`, { opacity: 1, duration: .3 }, t + d - .2); });
  to('#p3 .tint.ache', { opacity: .95, duration: 1.2, ease: 'power2.in' }, 2.4); wave('#p3 .from .wave', 2, 3.5);
  // 4 바꾸기: 옛 습관에 줄이 그어지고 새 습관이 또렷해진다
  a = 3 * o.sec; to('#p4 .old i', { scaleX: 0, duration: .3 }, .2); to('#p4 .new', { opacity: .14, duration: .3 }, .2); to('#p4 .tint.cause', { opacity: 0, duration: .3 }, .2);
  [0, 1, 2].forEach((i) => { to(`#p4 .w${i} .old i`, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, .75 + i * .95); to(`#p4 .w${i} .new`, { opacity: 1, duration: .5 }, 1.1 + i * .95); }); to('#p4 .tint.cause', { opacity: 1, duration: 2.2 }, 1.1);
  // 구간 두 개를 견주는 표는 왼쪽 구간이 차례로 켜지고, 이어서 오른쪽 구간이 켜진다
  to('#p4 .duo', { opacity: .14, duration: .3 }, .2); [0, 1].forEach((k) => [0, 1, 2, 3].forEach((i) => to(`#p4 .k${k}.r${i}`, { opacity: 1, duration: .45 }, .6 + k * 1.7 + i * .38)));
  // 5 한 문장: 아픈 곳에서 원인으로 불이 옮겨 간다
  a = 4 * o.sec; breathe('#p5 .cam', 1.035); breathe('#p5 .shot', 1.06); relight('#p5', .26, .25, o.cause ? 2.2 : 1.5);
  to('#p5 .tint.cause', { opacity: 0, duration: .45 }, .25); to('#p5 .tint.ache', { opacity: .35, duration: .4 }, .25); to('#p5 .tint.ache', { opacity: .95, duration: .6 }, .75); to('#p5 .tint.cause', { opacity: .95, duration: 1.3, ease: 'power2.inOut' }, 1.9);
  // 6 물음: 기운 쪽이 바로 섰다가 돌아온다. 글로 묻는 장은 1번과 2번이 차례로 켜졌다가 둘 다 켜지고, 끝에 댓글 안내에 불이 온다
  a = 5 * o.sec; const deg = o.ask === 'sitting' ? -22 : -5;
  if (o.ask) { to('#hat,#hal', { rotation: 0, duration: .8, ease: 'sine.inOut' }, .3); to('#hat,#hal', { rotation: deg, duration: 1.5, ease: 'power2.inOut' }, 1.5); }
  else {
    to('#p6 .choice', { opacity: .24, duration: .35 }, .25); to('#p6 .txt p', { opacity: .5, duration: .35 }, .25);
    [[1, .75], [2, 2.05]].forEach(([i, t]) => {
      const q = '#p6 .c' + i; to(q, { opacity: 1, duration: .3, ease: 'power2.out' }, t); from(q + ' .run', { scaleX: 0, opacity: 1 }, { scaleX: 1, opacity: 1, duration: .75, ease: 'power2.inOut' }, t); from(q + ' b', { scale: 1 }, { scale: 1.09, duration: .26, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t + .05);
      if (i === 1) to(q, { opacity: .24, duration: .35 }, 1.95);
    });
    to('#p6 .choice', { opacity: 1, duration: .45 }, 3.25); to('#p6 .txt p', { opacity: 1, duration: .5, ease: 'power2.out' }, 3.5); to('#p6 .run', { opacity: 0, duration: .5 }, 4.2);
  }
  // 7 마무리: 사진이 천천히 다가오고, 둘째 줄과 저장하라는 말에 차례로 불이 켜진다
  a = 6 * o.sec; breathe('#p7 .shot', 1.05); relight('#p7', .3, .25, 1.2); from('#p7 .foot', { filter: 'brightness(1)' }, { filter: 'brightness(1.5)', duration: .5, ease: 'power2.out' }, 2.3); to('#p7 .foot', { filter: 'brightness(1)', duration: .5 }, 4.3);
  main.set({}, {}, o.count * o.sec);
  return main;
}

// 본인 감량 이야기의 2~4장면. 두 달에 내려간 선이 핑(4.00)에 바닥을 치고 북(4.80)에 더 높이 올라간다. 여섯 달 선은 쿵(7.72)에, 나머지 선은 딸깍(12.22)에 닿는다
function storyMotion(main, { to, from, set, wave, wipe }, [b2, b3, b4]) {
  const grow = (q, t, d) => from(q + ' .draw', { strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, duration: d, ease: 'power1.in' }, t);
  // 선 끝이 앞 점을 떠나 새 점으로 가는 동안 숫자도 옮겨 가며 줄어든다. 앞 숫자는 비켜난 다음(back)에 다시 나타난다. 되감아도 같은 그림이 나오게 숫자까지 시간표에 넣는다
  const walk = (p, t, d, back) => {
    const g = document.querySelector(p + ' .run'), n = document.querySelector(p + ' .count'), [x, y] = g.dataset.from.split(',').map(Number), [nx, ny, k] = n.dataset.go.split(',').map(Number), svgOrigin = n.getAttribute('x') + ' ' + n.getAttribute('y'), now = { v: Number(n.dataset.to), get kg() { return this.v; }, set kg(v) { this.v = v; n.textContent = Math.round(v) + 'kg'; } };
    grow(p + ' .leg', t, d); grow(p + ' .span', t, d); from(g, { x, y }, { x: 0, y: 0, duration: d, ease: 'power1.in' }, t); from(now, { kg: Number(n.dataset.from) }, { kg: Number(n.dataset.to), duration: d, ease: 'power1.in' }, t); to(g, { opacity: 1, duration: .25 }, t + .12);
    set(p + ' .stay', { opacity: 0 }, t); set(n, { opacity: 1 }, t); from(n, { x: nx, y: ny, scale: k, svgOrigin }, { x: 0, y: 0, scale: 1, svgOrigin, duration: d, ease: 'power1.in' }, t); to(p + ' .stay', { opacity: 1, duration: .2 }, back);
    from(n, { scale: 1.26, svgOrigin }, { scale: 1, svgOrigin, duration: .4, ease: 'power3.out' }, t + d); wave(p + ' .run .wave', 2.4, t + d); wave(p + ' .run .wave', 2.4, t + d + 1.15);
  };
  set('#p2 .draw,#p2 .dip,#p2 .peak', { opacity: 0 }, b2); from('#p2 .shot', { scale: 1.1 }, { scale: 1, duration: 3.9, ease: 'sine.out' }, b2); wipe('#p2 .l1', b2, 3.1, .35); wipe('#p2 .l2', b2, 4.05, .4); wipe('#p2 .point', b2, 4.55, .5);
  grow('#p2 .fall', 3.25, .75); to('#p2 .dip', { opacity: 1, duration: .12 }, 3.96); grow('#p2 .rise', 4.15, .65); to('#p2 .peak', { opacity: 1, duration: .1 }, 4.76);
  from('#p2 .pop', { scale: 1.3, transformOrigin: '100% 100%' }, { scale: 1, duration: .4, ease: 'power3.out' }, 4.8); from('#p2 .shot', { x: 0 }, { x: 9, duration: .05, repeat: 5, yoyo: true, ease: 'none' }, 4.8); wave('#p2 .peak .wave', 2.2, 4.8);
  set('#p3 .draw,#p3 .run,#p3 .count,#p3 .next', { opacity: 0 }, b3); set('#p3 .glow', { opacity: .45 }, b3); walk('#p3', 6.8, .92, 7.36); to('#p3 .glow', { opacity: 1, duration: .5 }, 7.7); wipe('#p3 .do', b3, 7.95, .6); to('#p3 .next', { opacity: 1, duration: .5 }, 8.3);
  set('#p4 .draw,#p4 .run,#p4 .count,#p4 .do', { opacity: 0 }, b4); walk('#p4', 11.42, .8, 12); to('#p4 .do', { opacity: 1, duration: .3 }, 11.5);
}

// 릴스 18초. 소리(sound.py)의 박자에 맞춘다: 핑 1.88·4.00, 쿵 7.72, 딸깍 12.22, 마무리 화음 15.62, 화면이 바뀌는 바람 소리 2.96·6.38·10.98·14.38
function reelMotion(main, o) {
  const to = (q, v, t) => main.to(q, v, t), from = (q, x, v, t) => main.fromTo(q, x, { immediateRender: false, ...v }, t), set = (q, v, t) => main.set(q, v, t), wave = (q, k, t) => ripple(from, q, k, t);
  const HIDE = 'inset(-12% 100% -12% 0%)', wipe = (q, at, t, d = .5) => { set(q, { clipPath: HIDE }, at); from(q, { clipPath: HIDE }, { clipPath: 'inset(-12% -4% -12% 0%)', duration: d, ease: 'power2.out' }, t); };
  // 장면이 바뀔 때: 엑스레이를 찍듯 빛 한 줄이 위에서 아래로 지나가며 다음 장면이 드러난다
  const cuts = [2.92, 6.34, 10.94, 14.34], [b2, b3, b4, b5] = cuts, UP = 'inset(0% 0% 100% 0%)';
  gsap.set('#p2,#p3,#p4,#p5', { clipPath: UP });
  cuts.forEach((t, i) => { from('#p' + (i + 2), { clipPath: UP }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .4, ease: 'power2.inOut' }, t); from('#scan', { y: -60, opacity: 1 }, { y: 1980, opacity: 1, duration: .4, ease: 'power2.inOut' }, t); set('#scan', { opacity: 0 }, t + .41); });
  // 1 훅: 0.72초까지 멈춘 완성 그림. 글은 내내 또렷하게 두고 그림만 움직인다
  from('#p1 .cam', { scale: 1 }, { scale: 1.06, duration: 2.64, ease: 'sine.in' }, .72); set('#p1 .cam', { scale: 1 }, 3.5);
  to('#p1 .tint.ache', { opacity: .35, duration: .2 }, .72); to('#p1 .tint.ache', { opacity: 1, duration: .3 }, .94); to('#p1 .tint.ache', { opacity: .95, duration: .2 }, 2.6); wave('#p1 .from .wave', o.zone === 'photo' ? 1.7 : 2.5, .94);
  if (o.trace) {
    to('#p1 .line,#p1 .case,#p1 .to', { opacity: 0, duration: .2 }, .72); to('#p1 .tint.cause', { opacity: 0, duration: .25 }, .72);
    from('#p1 .line', { opacity: 1, strokeDashoffset: 100 }, { opacity: 1, strokeDashoffset: 0, duration: .78, ease: 'power1.inOut' }, 1.1); from('#p1 .case', { opacity: .72, strokeDashoffset: 100 }, { opacity: .72, strokeDashoffset: 0, duration: .78, ease: 'power1.inOut' }, 1.1);
    to('#p1 .to', { opacity: 1, duration: .12 }, 1.82); to('#p1 .tint.cause', { opacity: .95, duration: .5, ease: 'power2.out' }, 1.88);
  }
  wave('#p1 .to .wave', o.zone === 'photo' ? 1.7 : 3.2, 1.88); from('#p1 .l2', { filter: 'brightness(1)' }, { filter: 'brightness(1.5)', duration: .16, yoyo: true, repeat: 1, ease: 'sine.out' }, 1.88);
  if (o.story) storyMotion(main, { to, from, set, wave, wipe }, cuts); else {
  // 2 현장: 한 줄씩 드러난다
  from('#p2 .shot', { scale: 1.1 }, { scale: 1, duration: 3.9, ease: 'sine.out' }, b2); wipe('#p2 .l1', b2, 3.2, .45); wipe('#p2 .l2', b2, 3.86, .5); wipe('#p2 .point', b2, 4.6, .6);
  // 3 그래프: 셋째 막대가 끝에 닿는 순간 쿵, 아픈 곳이 붉어진다
  from('#p3 .cam', { scale: 1 }, { scale: 1.05, duration: 5, ease: 'none' }, b3); set('#p3 .bar', { width: 0 }, b3); set('#p3 .word,#p3 .tint.ache', { opacity: 0 }, b3); wipe('#p3 .punch', b3, 8.4, .7);
  [[6.76, .32, 'power2.out'], [7.08, .32, 'power2.out'], [7.38, .34, 'power3.in']].forEach(([t, d, ease], i) => { const b = document.querySelector('#p3 .r' + i + ' .bar'); if (!b) return; to(b, { width: b.style.width, duration: d, ease }, t); to('#p3 .r' + i + ' .word', { opacity: 1, duration: .14 }, t + d - .04); });
  from('#p3 .r2 .word', { scale: 1.3, transformOrigin: '100% 60%' }, { scale: 1, duration: .4, ease: 'power3.out' }, 7.72); from('#p3 .cam', { x: 0 }, { x: 10, duration: .05, repeat: 5, yoyo: true, ease: 'none' }, 7.72);
  to('#p3 .tint.ache', { opacity: 1, duration: .1 }, 7.7); wave('#p3 .from .wave', 2.4, 7.72); wave('#p3 .from .wave', 2.4, 8.9);
  // 4 바꾸기: 딸깍, 옛 습관에 줄이 그어지고 새 습관이 또렷해진다. 멈춤 문장은 처음부터 보인다
  set('#p4 .old i', { scaleX: 0 }, b4); set('#p4 .new,#p4 .sub,#p4 .goal', { opacity: .1 }, b4); set('#p4 .tint.cause', { opacity: 0 }, b4);
  to('#p4 .old i', { scaleX: 1, duration: .2, ease: 'power2.in' }, 12.06); to('#p4 .new', { opacity: 1, duration: .3 }, 12.22); to('#p4 .tint.cause', { opacity: 1, duration: 1, ease: 'power2.out' }, 12.22); to('#p4 .sub', { opacity: 1, duration: .3 }, 12.5); to('#p4 .goal', { opacity: 1, duration: .35 }, 12.95);
  }
  // 5 보내기: 선이 날아가 종이비행기에 닿는다
  from('#p5 .cam,#p5 .shot', { scale: 1.06 }, { scale: 1, duration: 3.6, ease: 'sine.out' }, b5); set('#p5 .fly,#p5 .case', { strokeDashoffset: 100, opacity: 0 }, b5); set('#p5 .plane,#p5 .end,#p5 .me', { opacity: 0 }, b5); wipe('#p5 .cta', b5, 14.62, .7);
  from('#p5 .fly', { strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, duration: .62, ease: 'power2.in' }, 15); from('#p5 .case', { strokeDashoffset: 100, opacity: .6 }, { strokeDashoffset: 0, opacity: .6, duration: .62, ease: 'power2.in' }, 15);
  from('#p5 .plane', { opacity: 1, scale: .5, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)' }, 15.56); wave('#p5 .plane .wave', 2.4, 15.62); wave('#p5 .plane .wave', 2.4, 16.7); to('#p5 .end', { opacity: 1, duration: .4 }, o.story ? 15.62 : 16); to('#p5 .me', { opacity: 1, duration: .4 }, 16);
  // 끝: 같은 빛 한 줄이 지나가며 첫 장면이 다시 드러난다. 되풀이해도 튀지 않는다
  set('#p2,#p3,#p4', { visibility: 'hidden' }, 15); from('#p5', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: .34, ease: 'power2.inOut' }, 17.6); from('#scan', { y: -60, opacity: 1 }, { y: 1980, opacity: 1, duration: .34, ease: 'power2.inOut' }, 17.6); set('#scan', { opacity: 0 }, 17.95);
  main.set({}, {}, o.sec); return main;
}
