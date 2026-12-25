// 뼈 판화(1824년, 저작권이 끝난 그림)를 화면에 얹는다. 좌표는 모두 원본 그림의 점 자리다
const { file } = require('./pick.js');
const PLATES = {
  back: { src: file('assets', 'plate-back.jpg'), w: 2872, h: 3723 },   // 뒤에서 본 온몸
  cage: { src: file('assets', 'plate-cage.jpg'), w: 2809, h: 3772 },   // 뒤에서 본 등뼈·갈비뼈·골반
  side: { src: file('assets', 'plate-side.jpg'), w: 2809, h: 3772 },   // 옆에서 본 등뼈
  front: { src: file('assets', 'plate-front.jpg'), w: 2872, h: 3723 }, // 앞에서 본 온몸
};
const n = (v) => +v.toFixed(1);
// 원본의 한 점(from)이 화면의 한 점(to)에 오도록 k배로 놓는다
// wipe = 새겨진 작은 글자를 지울 자리, clone = 옆 자리를 베껴 덮을 자리, tint = 불 들어오는 자리(ache 아픈 곳, cause 원인)
function plate(name, { k, from, to, wipe = [], clone = [], tint = [], cls = '', fade = '', id = '', clip = null, dye = '' }) {
  const p = PLATES[name], L = to[0] - from[0] * k, Y = to[1] - from[1] * k, W = p.w * k, H = p.h * k;
  const box = (x, y, rx, ry = rx) => `left:${n((x - rx) * k)}px;top:${n((y - ry) * k)}px;width:${n(2 * rx * k)}px;height:${n(2 * ry * k)}px`;
  const spot = ([x, y, r = 17]) => `<i class="wipe" style="${box(x, y, r)}"></i>`;
  const copy = ([x, y, dx, dy, r = 20]) => `<i class="clone" style="${box(x, y, r)};background-image:url('${p.src}');background-size:${n(W)}px auto;background-position:${n(-(x - r + dx) * k)}px ${n(-(y - r + dy) * k)}px"></i>`;
  const light = ([c, x, y, rx, ry, o = 1]) => `<b class="tint ${c}" style="${box(x, y, rx, ry)};opacity:${o}"></b>`;
  const cut = clip ? `;clip-path:inset(${Math.round(clip[1] * k)}px ${Math.round((p.w - clip[2]) * k)}px ${Math.round((p.h - clip[3]) * k)}px ${Math.round(clip[0] * k)}px)` : '';
  return {
    at: (x, y) => [n(L + x * k), n(Y + y * k)],
    html: `<div class="plate ${cls}"${fade ? ` style="-webkit-mask-image:${fade};mask-image:${fade}"` : ''}><div class="sheet"${id ? ` id="${id}"` : ''} style="left:${n(L)}px;top:${n(Y)}px;width:${n(W)}px;height:${n(H)}px;transform-origin:${n(from[0] * k)}px ${n(from[1] * k)}px${cut}"><div class="ink"><img src="${p.src}" alt="">${wipe.map(spot).join('')}${clone.map(copy).join('')}</div>${tint.map(light).join('')}${dye ? `<b class="dye" style="background:${dye}"></b>` : ''}</div></div>`,
  };
}

// 뼈 바깥에 새겨진 작은 글자 자리. 뼈 위의 글자는 판화의 일부로 둔다
const LOW = [[1249, 2145, 20], [1212, 2264, 20], [1158, 2396, 20], [1159, 2514, 20], [1174, 2668, 20], [830, 2629, 20], [1686, 2311, 20], [1691, 2427, 20], [1714, 2518, 20], [1725, 2676, 20], [2058, 2709, 18], [1215, 3211, 20], [1540, 2881, 13], [1525, 2990, 13], [1521, 3098, 13]];
const NAPE = [[1231, 508, 20], [1260, 605, 18], [1247, 728, 20], [1225, 827, 20], [1597, 519, 20], [1566, 625, 18], [1579, 759, 20], [1599, 852, 18], [1918, 672, 16]];
const SPINE = [[1858, 1346, 20], [1967, 971, 20], [1948, 2185, 20], [1948, 2730, 20], [1909, 3178, 20], [2101, 355, 18], [2101, 640, 18], [1860, 1698, 18]];
// 부위마다 쓰는 판화와 자리: cover 표지, side 그래프 옆, half 종이 옆, say 한 문장
const SCENE = {
  neck: {
    glow: [610, 440], ring: [1424, 556], dot: [1478, 872], bend: -10, hot: [2290, 480],
    // 나레이션 보충 표시의 자리. 옆 그림: stiff 굳은 등, rise 거기서 아픈 목으로 오르는 선의 굽이. 뒤 그림(cage): lift 가슴을 여는 화살표, spine 등뼈
    stiff: [2127, 1070], rise: [[2142, 905], [2307, 725]], lift: [[985, 1647], [931, 1465], [957, 1257], [1076, 1117]], spine: [1336, 1361],
    cover: ['back', { k: 1.062, from: [1480, 560], to: [596, 318], wipe: [[1545, 236], [1695, 294, 20], [1695, 376, 20], [1216, 712, 15], [1131, 737, 15], [1280, 765, 16], [1276, 838, 15], [1690, 753, 15], [1855, 756, 16], [1706, 831, 15]], clone: [[1448, 306, 8, -36, 18], [1583, 696, 0, 38], [1576, 835, 44, 14]], tint: [['ache', 1450, 552, 150, 130, .95], ['cause', 1480, 880, 175, 270, .95]] }],
    side: { k: .6, from: [2300, 470], to: [958, 250], clip: [1770, 192, 2600, 3772], fade: 'linear-gradient(#000 0 1010px,transparent 1290px)', wipe: SPINE, tint: [['ache', 2280, 430, 330, 300, .95]] },
    half: { k: .7, from: [1450, 1400], to: [1074, 770], fade: 'linear-gradient(transparent 230px,#000 420px 930px,transparent 1096px)', wipe: NAPE, tint: [['cause', 1450, 1380, 260, 620, 1]] },
    say: { k: .66, from: [1440, 640], to: [560, 560], fade: 'linear-gradient(transparent 380px,#000 470px 960px,transparent 1160px)', wipe: NAPE, tint: [['ache', 1410, 640, 230, 250, .95], ['cause', 1450, 1330, 300, 520, .95]] },
    reel: {
      cover: { k: 1.25, to: [560, 500], fade: 'linear-gradient(transparent 110px,#000 450px 860px,rgba(0,0,0,.2) 1060px,rgba(0,0,0,.12) 1520px,transparent 1880px)' }, side: { k: .64, to: [960, 760], fade: 'linear-gradient(transparent 500px,#000 640px 1560px,transparent 1860px)' },
      half: { k: .77, to: [1100, 960], fade: 'linear-gradient(transparent 560px,#000 760px 1100px,transparent 1290px)' }, say: { k: .8, to: [540, 430], fade: 'linear-gradient(transparent 120px,#000 330px 740px,transparent 960px)' }, from: [1440, 640],
    },
  },
  back: {
    glow: [560, 430], ring: [1318, 2440], dot: [1420, 2990], bend: -22, hot: [2260, 2440],
    cover: ['cage', { k: .68, from: [1440, 2480], to: [560, 270], wipe: LOW, tint: [['ache', 1440, 2400, 250, 330, .95], ['cause', 1420, 3010, 520, 360, .95]] }],
    side: { k: .56, from: [2250, 2420], to: [900, 756], clip: [1770, 1180, 2600, 3772], fade: 'linear-gradient(transparent 330px,#000 520px 1150px,transparent 1330px)', wipe: SPINE, tint: [['ache', 2220, 2440, 400, 520, .95]] },
    half: { k: .6, from: [1450, 2700], to: [1096, 806], fade: 'linear-gradient(transparent 400px,#000 560px 930px,transparent 1096px)', wipe: LOW, tint: [['cause', 1440, 2950, 700, 430, 1]] },
    say: { k: .62, from: [1440, 2400], to: [560, 664], fade: 'linear-gradient(transparent 400px,#000 590px 980px,transparent 1160px)', wipe: LOW, tint: [['ache', 1440, 2400, 260, 340, .95], ['cause', 1420, 3000, 560, 380, .95]] },
    reel: {
      cover: { k: .76, to: [540, 520], fade: 'linear-gradient(transparent 110px,#000 450px 860px,rgba(0,0,0,.2) 1060px,rgba(0,0,0,.12) 1520px,transparent 1880px)' }, side: { k: .62, to: [930, 1000], fade: 'linear-gradient(transparent 540px,#000 740px 1400px,transparent 1700px)' },
      half: { k: .67, to: [1120, 960], fade: 'linear-gradient(transparent 560px,#000 760px 1100px,transparent 1290px)' }, say: { k: .74, to: [540, 450], fade: 'linear-gradient(transparent 120px,#000 330px 740px,transparent 960px)' }, from: [1440, 2400],
    },
  },
};
module.exports = { PLATES, SCENE, plate };
