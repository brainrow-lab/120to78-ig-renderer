// 글을 보고 그림을 고른다: 목·허리는 뼈 판화, 나머지는 사진
const path = require('path'), { pathToFileURL } = require('url');
const file = (...p) => pathToFileURL(path.join(__dirname, ...p)).href;
const T = (v) => String(v ?? '').replace(/[\u200b-\u200d\ufeff]/g, '').trim();
const say = (o, keys) => keys.split(' ').map((k) => T((o || {})[k])).join('\n');

// 가로·세로, 가운데로 놓을 점(원본 좌표), 표지에서의 밝기
const PHOTOS = {
  real_scale_120to78: [1152, 864, 576, 430, 1.2], scene_barbell_rack: [1344, 756, 765, 378, .72], scene_bench_postworkout: [1344, 756, 747, 378, .9], scene_evening_tea_table: [1344, 756, 560, 400, .8], scene_foamroller_mat: [1344, 756, 720, 390, .7], scene_kettlebell_floor: [1344, 756, 690, 380, .84],
  scene_morning_water_coffee: [1344, 756, 780, 390, .74], scene_office_desk_posture: [1344, 756, 713, 380, .8], scene_park_walking_path: [1344, 756, 680, 370, .72], scene_protein_plate: [1344, 756, 690, 370, .78], scene_treadmill_incline: [1344, 756, 614, 378, .82],
};
// 사진 속 두 숫자(120.0과 78.0) 자리. 표지에서 둘을 선으로 잇는다
const MARKS = { real_scale_120to78: [[320, 361], [905, 354]] };
const photoOf = (x) => { if (x && typeof x === 'object') return { dim: .8, focus: null, ...x }; const [w, h, fx, fy, dim] = PHOTOS[x]; return { id: x, src: file('..', '..', 'assets', x + '.jpg'), w, h, focus: [fx, fy], dim, marks: MARKS[x] }; };

// 사진이 안 적힌 글에 쓸 순서. 체중계 사진(본인 기록)은 글이 직접 골랐을 때만 쓴다
const S = (...n) => n.map((x) => 'scene_' + x);
const BY_TOPIC = [
  [/대사|식단|혈당|체중/, S('protein_plate', 'morning_water_coffee', 'evening_tea_table', 'park_walking_path')],
  [/무릎|발목|유산소|걷기|러닝/, S('treadmill_incline', 'park_walking_path', 'foamroller_mat', 'kettlebell_floor')],
  [/운동|근력/, S('kettlebell_floor', 'bench_postworkout', 'foamroller_mat', 'treadmill_incline')],
  [/./, S('foamroller_mat', 'bench_postworkout', 'office_desk_posture', 'evening_tea_table')],
];
const NECK = /(?<![발손제항주과])목(?!표|적|요일|차|록|소리)|경추/, BACK = /허리(?!둘레)|척추|요추|디스크/;
const CAUSE = { neck: /흉추|날개뼈|견갑|가슴|(?<![가-힣0-9])등(?=[이은을에도과만의부 ])/, back: /골반|엉덩|고관절|둔근|좌골|꼬리뼈/ };

function pick(d) {
  // 아픈 곳은 표지와 그래프 제목으로 정한다. 마무리 문장에 스친 낱말로는 정하지 않는다
  const part = T(d.body_part), text = say(d.slide1, 'headline_line1 headline_line2 subcopy_line1') + '\n' + say(d.slide3, 'headline_line1 headline_line2');
  const zone = /목|경추/.test(part.replace(/발목|손목/g, '')) && NECK.test(text) ? 'neck' : /허리|척추|골반/.test(part) && BACK.test(text) ? 'back' : 'photo';
  const q = say(d.slide6, 'question_line1 question_line2 opt1_title opt2_title');
  const ask = zone === 'neck' && /어깨.*(높|낮|기울|비슷|대칭)/s.test(q) ? 'shoulders' : zone === 'back' && /앉|의자|기대/.test(q) ? 'sitting' : '';

  const url = T(d.evidence_photo_url), own = (s) => [T((d[s] || {}).photo_asset_id)].find((x) => PHOTOS[x]), named = [url.split('/assets/').pop().replace(/\.(jpg|jpeg|png|webp)(\?.*)?$/i, ''), own('slide2')].find((x) => PHOTOS[x]);
  const mine = d.photo && d.photo.src ? d.photo : named, list = BY_TOPIC.find(([re]) => re.test(`${T(d.pillar)} ${part}`) || re.source === '.')[1], used = [];
  const take = (...from) => { const x = from.find((p) => p && !used.includes(p)); used.push(x); return x; };
  const first = take(mine, zone === 'neck' && 'scene_office_desk_posture', zone === 'back' && 'scene_evening_tea_table', ...list);
  // 2장과 5장은 글이 고른 사진(photo_asset_id)이 먼저다. 5장이 고른 사진은 2장이 먼저 가져가지 않게 비켜 둔다
  const last = own('slide5'), photos = zone === 'photo' ? { cover: first, scene: take(own('slide2'), ...list.filter((x) => x !== last)), say: take(last, ...list) } : { scene: first };
  photos.end = take('scene_barbell_rack', 'scene_kettlebell_floor', ...list);
  return { zone, ask, cause: zone !== 'photo' && CAUSE[zone].test(text + '\n' + say(d.slide5, 'principle_line1 principle_line2 footer_note')), photos };
}
module.exports = { pick, photoOf, file, T, PHOTOS };
