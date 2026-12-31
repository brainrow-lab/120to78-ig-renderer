// 사진 한 장을 고른다: 글에 나온 말과 맞는 사진이 먼저이고, 지난 글에서 쓴 사진은 한동안 쉰다
// 사진마다 assets/catalog.json에 적혀 있다: words(이 말이 나오면 바로 떠오르는 사진), hints(넌지시 어울리는 말), topics(말이 없어도 써도 되는 주제), look(비슷해 보이는 것끼리 같은 이름), months(그 달에만)
const REST = { cover: 12, near: 3, inner: 5, bone: 4 }; // 표지에 쓴 사진이 쉬는 글 수, 어디든 쓴 사진이 표지를 쉬는 글 수, 안쪽 장에서 쉬는 글 수, 뼈 그림 표지가 쉬는 글 수
const rowOf = (job) => String(job ?? '').replace(/_[^_]*$/, ''); // 그림 번호(IG-2026-012_fh9qs)에서 글 번호만

// 지난 기록을 글마다 마지막 것만 남겨 가까운 차례로 센다. again은 같은 글을 앞서 그릴 때 쓴 사진
function history(used, job) {
  const row = rowOf(job), list = (Array.isArray(used) ? used : []).filter((p) => p && typeof p === 'object' && (p.row || p.job)), id = (p) => p.row || rowOf(p.job), last = new Map(), all = (p) => [p.cover, p.scene, p.say, p.end];
  for (const p of list) if (id(p) !== row) { last.delete(id(p)); last.set(id(p), p); }
  const past = [...last.values()].reverse(), mine = list.filter((p) => id(p) === row), ago = (hit) => { const i = past.findIndex(hit); return i < 0 ? Infinity : i + 1; };
  return { cover: (x) => ago((p) => p.cover === x), any: (x) => ago((p) => all(p).includes(x)), again: (x) => mine.some((p) => all(p).includes(x)), last: past.slice(0, 2).map((p) => p.cover) };
}

// 말이 몇 가지 나왔나: [제목에서, 이어지는 글에서]. 둘을 이어 놓고 찾아서, 제목의 '앉는 자세'가 바로 아래 글의 '허리'와 이어지는 것도 안다
const found = (words, head, body) => { const n = [new Set(), new Set()]; if (words) for (const m of (head + '\n' + body).matchAll(new RegExp(words, 'g'))) n[m.index < head.length ? 0 : 1].add(m[0]); return n.map((x) => x.size); };
// 어울리는 정도: 제목에 나온 말 10, 이어지는 글에 나온 말 8, 넌지시 어울리면 4와 3, 글의 다른 장에 나온 말 2.5, 주제만 맞으면 2(첫 주제)나 그보다 아래. 바로 떠오르는 말이 여럿 맞으면 조금 더, 넌지시 어울리는 말이나 주제까지 맞으면 그보다 덜 더한다
function fit(x, { head, body, rest, topics, hint }) {
  const n = [...found(x.words, head, body), ...found(x.hints, head, body)], t = topics.findIndex((k) => x.topics.includes(k)), base = Math.max(...[10, 8, 4, 3].map((v, i) => (n[i] ? v : 0)), hint === x.id ? 4 : 0, found(x.words, rest, '')[0] ? 2.5 : 0, t < 0 ? 0 : 2 / (t + 1));
  const w = n[0] + n[1], h = n[2] + n[3]; return base && base + Math.min(2, Math.max(0, w - 1)) * .5 + Math.min(2, w ? h : Math.max(0, h - 1)) * .25 + (t < 0 ? 0 : .25);
}
// 점수가 같을 때 글마다 차례가 다르게 섞는 값
const mix = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };

// list에서 taken(이 글에서 이미 쓴 것)을 빼고 고른다. 어울리지 않는 사진과 쉬는 사진은 다른 것이 하나도 없을 때만 쓴다
// 쉬는 까닭(tired)이 무거운 것부터: 3 같은 글을 앞서 그릴 때 썼다, 2 가까운 글의 표지였다, 1 바로 앞 글들의 어딘가에 나왔다(표지 글에 그 말이 나오면 바로 앞 한 글만 본다)
function choose(list, { page, text, past, taken, job, month }) {
  const cover = page === 'cover', looks = cover ? past.last.map((id) => (list.find((x) => x.id === id) || {}).look) : [];
  const rank = list.filter((x) => !taken.includes(x.id) && (!x.months || x.months.includes(month))).map((x) => {
    const s = fit(x, text), any = past.any(x.id), front = past.cover(x.id), tired = past.again(x.id) ? 3 : cover && front <= REST.cover ? 2 : any <= (!cover ? REST.inner : s < 8 ? REST.near : 1) ? 1 : 0;
    return { id: x.id, s, tired, off: s ? 0 : 1, alike: looks.includes(x.look) ? 1 : 0, ago: tired === 2 ? front : any, mix: mix(`${job}|${page}|${x.id}`) };
  });
  const older = (a, b) => (a.ago === b.ago ? 0 : b.ago - a.ago), by = (a, b) => a.off - b.off || a.tired - b.tired || (a.tired ? older(a, b) : 0) || b.s - a.s || a.alike - b.alike || older(a, b) || a.mix - b.mix;
  return (rank.sort(by)[0] || {}).id;
}
module.exports = { choose, history, rowOf, REST };
