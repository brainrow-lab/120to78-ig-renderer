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
  // 여러 줄 글: 정한 줄 수를 넘으면 줄인다
  for (const e of $$('[data-lines]')) { const [n, min] = e.dataset.lines.split(',').map(Number), rows = () => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); while (e.textContent.trim() && rows() > n && size(e) > min) e.style.fontSize = size(e) - 1 + 'px'; if (e.textContent.trim() && rows() > n) notes.push(`${page(e)}장: 글이 ${n}줄을 넘어요(${say(e)}…)`); }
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
    const list = words.filter((e) => p.contains(e) && e.closest('.foot,.txt,.row,.swap,.opt,.choice,.safe')).flatMap((e) => { const s = size(e); return [...(() => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects(); })()].filter((r) => r.width > 2).map((r) => { const m = (r.top + r.bottom) / 2; return { e, l: r.left - R.left, r: r.right - R.left, t: m - s * .42 - R.top, b: m + s * .42 - R.top }; }); });
    for (const a of list) if (a.l < safe[0] || a.r > safe[2] || a.t < safe[1] || a.b > safe[3]) notes.push(`${p.id.slice(1)}장: 글자가 끝에 닿아요(${say(a.e)})`);
    list.forEach((a, i) => list.slice(i + 1).forEach((b) => { if (a.e !== b.e && !a.e.contains(b.e) && !b.e.contains(a.e) && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2) notes.push(`${p.id.slice(1)}장: 글자가 겹쳐요(${say(a.e)} / ${say(b.e)})`); }));
  }
  return { bad, notes: [...new Set(notes)] };
}

// 쪽마다 5초. 첫 장면은 언제나 다 보이는 상태(피드에서 멈춰 보여도 완성된 그림)이고, 끝도 같아서 되풀이해도 튀지 않는다
function motion(o) {
  gsap.config({ nullTargetWarn: false });
  const main = gsap.timeline({ paused: true });
  if (o.kind === 'reel') return reelMotion(main, o);
  let a = 0; const to = (q, v, t) => main.to(q, v, a + t), from = (q, x, v, t) => main.fromTo(q, x, { immediateRender: false, ...v }, a + t);
  const wave = (q, r0, r1, t) => from(q, { attr: { r: r0 }, opacity: .85 }, { attr: { r: r1 }, opacity: 0, duration: 1.05, ease: 'power2.out' }, t), breathe = (q, s) => from(q, { scale: 1 }, { scale: s, duration: 2.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
  const relight = (p, dim, out, back) => { to(p + ' .l2', { opacity: dim, duration: .4 }, out); to(p + ' .l2', { opacity: 1, duration: .7, ease: 'power2.out' }, back); };
  // 1 표지: 아픈 곳이 뛰고 → 선이 원인으로 내려가고 → 원인과 둘째 줄에 불
  breathe('#p1 .cam', 1.035); breathe('#p1 .shot', 1.06);
  if (o.cause) {
    to('#p1 .line,#p1 .case,#p1 .to', { opacity: 0, duration: .3 }, .3); to('#p1 .tint.cause', { opacity: 0, duration: .4 }, .3); relight('#p1', .3, .3, 2.05);
    from('#p1 .line', { opacity: 1, strokeDashoffset: 100 }, { opacity: 1, strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 1.05); from('#p1 .case', { opacity: .72, strokeDashoffset: 100 }, { opacity: .72, strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 1.05);
    to('#p1 .to', { opacity: 1, duration: .25 }, 1.95); wave('#p1 .to .wave', 30, 96, 2.05); to('#p1 .tint.cause', { opacity: .95, duration: .8, ease: 'power2.out' }, 2);
  } else relight('#p1', .3, .3, 1.5);
  wave('#p1 .from .wave', 42, 104, .4); to('#p1 .tint.ache', { opacity: .45, duration: .35 }, .3); to('#p1 .tint.ache', { opacity: 1, duration: .5 }, .65); to('#p1 .tint.ache', { opacity: .95, duration: .3 }, 4.4);
  // 3 그래프: 막대가 하나씩 자라고, 마지막 막대와 함께 아픈 곳이 붉어진다
  a = 2 * o.sec; breathe('#p3 .cam', 1.03);
  to('#p3 .bar', { width: 0, duration: .4, ease: 'power2.in' }, .2); to('#p3 .word', { opacity: 0, duration: .25 }, .2); to('#p3 .tint.ache', { opacity: 0, duration: .4 }, .2);
  [[.85, .6], [1.5, .75], [2.35, 1.25]].forEach(([t, d], i) => { const b = document.querySelector(`#p3 .r${i} .bar`); if (!b) return; to(b, { width: b.style.width, duration: d, ease: i === 2 ? 'power3.inOut' : 'power2.out' }, t); to(`#p3 .r${i} .word`, { opacity: 1, duration: .3 }, t + d - .2); });
  to('#p3 .tint.ache', { opacity: .95, duration: 1.2, ease: 'power2.in' }, 2.4); wave('#p3 .from .wave', 58, 118, 3.5);
  // 4 바꾸기: 옛 습관에 줄이 그어지고 새 습관이 또렷해진다
  a = 3 * o.sec; to('#p4 .old i', { scaleX: 0, duration: .3 }, .2); to('#p4 .new', { opacity: .14, duration: .3 }, .2); to('#p4 .tint.cause', { opacity: 0, duration: .3 }, .2);
  [0, 1, 2].forEach((i) => { to(`#p4 .w${i} .old i`, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, .75 + i * .95); to(`#p4 .w${i} .new`, { opacity: 1, duration: .5 }, 1.1 + i * .95); }); to('#p4 .tint.cause', { opacity: 1, duration: 2.2 }, 1.1);
  // 5 한 문장: 아픈 곳에서 원인으로 불이 옮겨 간다
  a = 4 * o.sec; breathe('#p5 .cam', 1.035); breathe('#p5 .shot', 1.06); relight('#p5', .26, .25, o.cause ? 2.2 : 1.5);
  to('#p5 .tint.cause', { opacity: 0, duration: .45 }, .25); to('#p5 .tint.ache', { opacity: .35, duration: .4 }, .25); to('#p5 .tint.ache', { opacity: .95, duration: .6 }, .75); to('#p5 .tint.cause', { opacity: .95, duration: 1.3, ease: 'power2.inOut' }, 1.9);
  // 6 물음: 기운 쪽이 바로 섰다가 돌아온다
  a = 5 * o.sec; const deg = o.ask === 'sitting' ? -22 : -5;
  if (o.ask) { to('#hat,#hal', { rotation: 0, duration: .8, ease: 'sine.inOut' }, .3); to('#hat,#hal', { rotation: deg, duration: 1.5, ease: 'power2.inOut' }, 1.5); }
  main.set({}, {}, o.count * o.sec);
  return main;
}
