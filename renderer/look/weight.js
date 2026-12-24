// 본인 감량 이야기 릴스의 그래프 장면(2~4). 글의 slide3.chart가 'my_weight'일 때만 쓴다
// 그래프의 숫자는 아래 기록에서만 나온다. 글에 적힌 막대나 숫자는 받지 않는다(지어낸 숫자가 그래프에 들어가지 않게)
const C = require('./tokens.js'), { T } = require('./pick.js'), { esc, glow, photo, lines, down } = require('./card.js');

// 본인 기록: [몇 달째, 몸무게]. 세 점만 알기 때문에 사이는 곧은 선으로 잇는다. crash는 그 전에 굶고 뛰었던 때
const RECORD = { points: [[0, 120], [6, 98], [24, 78]], spans: ['6개월', '1년 6개월'], crash: { time: '두 달', down: 12, up: 18 } };
const PHOTOS = { cover: 'real_scale_120to78', scene: 'scene_treadmill_incline', end: 'scene_barbell_rack' };
const isStory = (d) => T(((d || {}).slide3 || {}).chart) === 'my_weight';

// 화면 자리. 셋째와 넷째 장면이 같은 자리를 써서, 장면이 바뀌어도 선이 이어져 보인다
const AT = RECORD.points.map(([m, kg]) => [Math.round(108 + m * 32.2), Math.round(664 + (120 - kg) * 9.8)]), BASE = AT[2][1] + 58;
const { down: DOWN, up: UP, time: TIME } = RECORD.crash, CRASH = [[104, 560], [404, 560 + DOWN * 21], [846, 560 + (DOWN - UP) * 21]];

const svg = (cls, x) => `<svg class="mark safe ${cls}" width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden="true">${x}</svg>`;
const say = (x, y, t, px, c, { a = 'start', w = 700, more = '' } = {}) => `<text x="${x}" y="${y}" font-size="${px}" font-weight="${w}" text-anchor="${a}" fill="${c}"${more}>${t}</text>`;
const draw = (d, c, px, o = 1) => `<path class="draw" pathLength="100" stroke-dasharray="100 100" d="${d}" fill="none" stroke="${c}" stroke-width="${px}" stroke-opacity="${o}" stroke-linecap="round"/>`;
const ring = ([x, y], r, c, bg, dot = 12, o = .5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}" fill-opacity="${o}" stroke="${c}" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="${dot}" fill="${c}"/>`;
const wave = ([x, y], r, c) => `<circle class="wave" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3" opacity="0"/>`;

// 굶고 뛰어 뺀 살이 더 크게 돌아온 선
function crash() {
  const [s, d, p] = CRASH;
  return svg('crash', `<g class="fall">${draw(`M${s}L${d}`, C.ground, 22, .6)}${draw(`M${s}L${d}`, C.soft, 7)}</g><g class="rise">${draw(`M${d}L${p}`, C.ground, 22, .6)}${draw(`M${d}L${p}`, C.pain, 24, .22)}${draw(`M${d}L${p}`, C.pain, 8)}</g>
<g class="dip">${ring(d, 24, C.soft, C.ground, 9, .7)}${say(d[0], d[1] + 92, `${TIME} −${DOWN}kg`, 52, C.ivory, { a: 'middle' })}</g><g class="peak">${wave(p, 42, C.pain)}${ring(p, 42, C.pain, C.ground)}${say(p[0] + 46, p[1] - 74, `+${UP}kg`, 104, C.ivory, { a: 'end', more: ' class="pop"' })}</g>`);
}

// 체중 그래프. step 1은 처음 구간, 2는 다음 구간을 그린다. 선 끝(run)이 앞 점을 떠나 새 점으로 가는 동안, 숫자(count)도 앞 숫자(stay) 자리에서 새 자리로 옮겨 가며 줄어든다
function chart(step, dark) {
  const [ink, hi, bg, faint] = dark ? [C.ivory, C.accent, C.ground, C.faint] : [C.ink, C.paperAccent, C.paper, C.paperFaint], one = step === 1, [a, b, c] = AT, [from, to] = one ? [a, b] : [b, c], kg = RECORD.points.map((p) => p[1]);
  const rules = AT.map(([, y]) => `<line x1="64" x2="934" y1="${y}" y2="${y}" stroke="${ink}" stroke-opacity=".14" stroke-width="2"/>`).join('');
  const span = (i, on) => { const [x1, x2] = [AT[i][0] + 8, AT[i + 1][0] - 8]; return `${on ? draw(`M${x1},${BASE}H${x2}`, hi, 4) : `<path d="M${x1},${BASE}H${x2}" stroke="${ink}" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>`}${say((x1 + x2) / 2, BASE + 50, RECORD.spans[i], 38, on ? ink : faint, { a: 'middle', w: on ? 700 : 500 })}`; };
  const quiet = one ? `<path d="M${b}L${c}" stroke="${ink}" stroke-opacity=".4" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 17"/>${say(c[0] + 44, c[1] - 62, `${kg[2]}kg`, 44, faint, { a: 'end' })}${span(1, false)}` : `<path d="M${a}L${b}" stroke="${ink}" stroke-opacity=".34" stroke-width="5" stroke-linecap="round"/>${say(a[0] + 46, a[1] - 26, `${kg[0]}kg`, 44, faint)}${span(0, false)}`;
  const [p, px, q] = one ? [[a[0] + 46, a[1] - 26], 64, [b[0] + 58, b[1] - 26]] : [[b[0] + 58, b[1] - 26], 78, [c[0] - 128, c[1] - 62]], count = ` class="count" data-from="${kg[step - 1]}" data-to="${kg[step]}" data-go="${p[0] - q[0]},${p[1] - q[1]},${px / 78}"`;
  return svg('chart', `${rules}<g class="${one ? 'next' : 'past'}">${quiet}</g><g class="leg">${draw(`M${from}L${to}`, hi, 26, .16)}${draw(`M${from}L${to}`, hi, 8)}</g><g class="span">${span(step - 1, true)}</g>
<g class="start">${ring(from, 26, hi, bg)}${say(...p, `${kg[step - 1]}kg`, px, ink, { more: ' class="stay"' })}</g>
<g class="run" data-from="${from[0] - to[0]},${from[1] - to[1]}">${wave(to, 40, hi)}${ring(to, 40, hi, bg)}</g>${say(...q, `${kg[step]}kg`, 78, ink, { more: count })}`);
}

function scenes(d) {
  const [s2, s3, s4] = [2, 3, 4].map((i) => d['slide' + i] || {}), core = s4.row_core || {}, head = (s) => `<div class="txt" style="top:300px">${lines('h2', s.headline_line1, s.headline_line2, { px: 96, min: 62, max: 866 })}</div>`, act = (html) => `<div class="txt" style="top:${BASE + 82}px"><p class="do" data-lines="2,38">${html}</p></div>`;
  return [
    `${photo(PHOTOS.scene, { h: 1160, box: 1120, dim: -.22, veil: down(52, 97) })}${crash()}
<div class="txt" style="bottom:470px">${lines('h2', s2.headline_line1, s2.headline_line2, { px: 100, min: 64, max: 866 })}<p class="point" data-lines="2,38" style="margin-top:34px">${esc(s2.key_point)}</p></div>`,
    `${glow(...AT[1], 760, 820)}${head(s3)}${chart(1, true)}${act(esc(d.reel_b3_punch || s3.body_line2 || s3.body_line1))}<div class="who safe">${esc(s3.safe_zone_label) || '제 기록이에요. 사람마다 달라요.'}</div>`,
    `${head(s4)}${chart(2, false)}${act([core.right_title, core.right_sub].map(esc).filter(Boolean).join('<br>'))}<div class="txt tell" style="bottom:446px"><p data-lines="1,32,2">${esc(s4.stop_rule)}</p></div>`,
  ];
}
const style = `.crash text,.chart text{letter-spacing:-.02em}p.do{font-size:54px;line-height:1.42;font-weight:700;text-wrap:balance}.dark p.do{color:${C.ivory}}.paper p.do{color:${C.ink}}.paper .tell p{font-size:36px;color:${C.paperPainText}}`;
module.exports = { isStory, scenes, style, RECORD, PHOTOS, AT, CRASH };
