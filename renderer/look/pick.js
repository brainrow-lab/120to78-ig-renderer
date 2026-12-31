// 글을 보고 그림을 고른다: 목·허리는 뼈 판화, 나머지는 사진
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { choose, history, REST } = require('./choose.js');
const file = (...p) => pathToFileURL(path.join(__dirname, ...p)).href;
const T = (v) => String(v ?? '').replace(/[\u200b-\u200d\ufeff]/g, '').trim();
const say = (o, keys) => keys.split(' ').map((k) => T((o || {})[k])).join('\n');

// 사진 목록. 사진을 더하려면 assets에 넣고 catalog.json에 한 칸을 더 적는다(코드는 그대로)
const LIST = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'catalog.json'), 'utf8')).photos, PHOTOS = Object.assign(Object.create(null), Object.fromEntries(LIST.map((x) => [x.id, x])));
const SCENES = LIST.filter((x) => x.photo_mode !== 'proof'); // 본인 체중계 사진은 글이 직접 골랐을 때만 쓴다
// 사진 속 두 숫자(120.0과 78.0) 자리. 표지에서 둘을 선으로 잇는다
const MARKS = { real_scale_120to78: [[320, 361], [905, 354]] };
const photoOf = (x) => { if (x && typeof x === 'object') return { dim: .8, focus: null, ...x }; const { width: w, height: h, focus, dim, sat } = PHOTOS[x]; return { id: x, src: file('..', '..', 'assets', x + '.jpg'), w, h, focus, dim, sat, marks: MARKS[x] }; };
const idOf = (v) => { const id = T(v).split('/').pop().replace(/\.(jpg|jpeg|png|webp)(\?.*)?$/i, ''); return PHOTOS[id] ? id : ''; };

const TOPIC = [[/대사|식단|혈당|체중/, 'food'], [/무릎|발목/, 'knee'], [/무릎|발목|유산소|걷기|러닝/, 'walk'], [/허리|골반|척추|어깨|등|목/, 'desk'], [/운동|근력|하체/, 'gym']];
const NECK = /(?<![발손제항주과])목(?!표|적|요일|차|록|소리)|경추/, BACK = /허리(?!둘레)|척추|요추|디스크/;
const CAUSE = { neck: /흉추|날개뼈|견갑|가슴|(?<![가-힣0-9])등(?=[이은을에도과만의부 ])/, back: /골반|엉덩|고관절|둔근|좌골|꼬리뼈/ };
// 본인 감량 이야기: 표지는 언제나 본인 체중계 사진이다
const isStory = (d) => T(((d || {}).slide3 || {}).chart) === 'my_weight';

function pick(d) {
  // 아픈 곳은 표지와 그래프 제목으로 정한다. 마무리 문장에 스친 낱말로는 정하지 않는다
  const own = isStory(d), part = T(d.body_part), bare = part.replace(/발목|손목/g, ''), text = say(d.slide1, 'headline_line1 headline_line2 subcopy_line1') + '\n' + say(d.slide3, 'headline_line1 headline_line2');
  const zone = own ? 'photo' : /목|경추/.test(bare) && NECK.test(text) ? 'neck' : /허리|척추|골반/.test(part) && BACK.test(text) ? 'back' : 'photo';
  const q = say(d.slide6, 'question_line1 question_line2 opt1_title opt2_title');
  const ask = zone === 'neck' && /어깨.*(높|낮|기울|비슷|대칭)/s.test(q) ? 'shoulders' : zone === 'back' && /앉|의자|기대/.test(q) ? 'sitting' : '';

  const reel = /^reel$/i.test(T(d.render_mode || d.mode)), past = history(d.used, T(d.job_id)), month = Number(d.month) || new Date(Date.now() + 324e5).getUTCMonth() + 1, taken = [], photos = {};
  const rest = [1, 2, 3, 4, 5, 6].map((n) => JSON.stringify(d['slide' + n] || '')).join('\n'), topics = [...new Set([...TOPIC.filter(([re]) => re.test(`${T(d.pillar)} ${bare}`)).map((x) => x[1]), 'food', 'walk'])]; // 이 계정의 글은 모두 살 빼는 이야기라, 음식과 걷기는 어느 글에나 어울린다
  // 표지 칸(evidence_photo_url)에 사진을 따로 적은 글은 그대로 따른다. 표지 칸과 2장이 같은 사진이면 안티그래비티가 적은 것이라 참고만 한다
  const url = idOf(d.evidence_photo_url), [s2, s5] = [2, 5].map((n) => idOf((d['slide' + n] || {}).photo_asset_id)), proof = [url, s2].find((x) => x && PHOTOS[x].photo_mode === 'proof');
  const named = own ? 'real_scale_120to78' : d.photo && d.photo.src ? d.photo : url && url !== s2 ? url : proof || '', hint = named ? '' : url || s2;
  const put = (page, fixed, { head = '', body = '', list = SCENES, on = topics } = {}) => { const x = fixed && !taken.includes(fixed) ? fixed : choose(list, { page, text: { head, body, rest: page === 'end' ? '' : rest, topics: on, hint: page === 'say' || page === 'end' ? '' : hint }, past, taken: [...taken, page === 'scene' && s5], job: T(d.job_id), month }); taken.push(x); photos[page] = x; };
  // 뼈 그림 표지가 가까운 글에 있었으면 표지만 사진으로 바꾼다. 목소리 릴스가 표지의 고리에 이름표를 붙일 때는 그대로 둔다
  const bone = 'bone_' + zone, rings = (((d.narration || {}).marks) || []).some((m) => m && Number(m.scene) === 1), swap = zone !== 'photo' && !rings && (past.again(bone) || past.cover(bone) <= REST.bone), cover = zone === 'photo' || swap;
  if (cover) put('cover', named, { head: say(d.slide1, 'headline_line1 headline_line2'), body: say(d.slide1, 'subcopy_line1') });
  // 2장과 5장은 글이 고른 사진(photo_asset_id)이 먼저다. 5장이 고른 사진은 2장이 먼저 가져가지 않게 비켜 둔다
  put('scene', cover ? named && s2 : named, { head: say(d.slide2, 'headline_line1 headline_line2 headline_accent headline_line2_tail'), body: say(d.slide2, 'body_line1 body_summary key_point') });
  if (zone === 'photo' && !reel) put('say', s5, { head: say(d.slide5, 'principle_line1 principle_line2'), body: say(d.slide5, 'footer_note') });
  if (zone === 'photo' || !reel) put('end', '', { list: SCENES.filter((x) => x.topics.includes('end')), on: ['end'] });
  return { zone, ask, cause: zone !== 'photo' && CAUSE[zone].test(text + '\n' + say(d.slide5, 'principle_line1 principle_line2 footer_note')), photos };
}
module.exports = { pick, photoOf, idOf, isStory, file, T, PHOTOS };
