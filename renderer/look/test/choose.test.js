// 2026-12-31: 표지에 늘 같은 사진만 올라갔다(열 장 가운데 목록의 맨 앞 것만 썼고, 지난 글에 무엇을 썼는지 몰랐다). 글에 맞는 사진을 고르고, 쓴 사진은 한동안 쉬게 한다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { NECK, BACK, DIET, STORY, TALK, post } = require('./post.js'), { pick, PHOTOS } = require('../pick.js'), { card } = require('../card.js'), { reel } = require('../reel.js'), { record } = require('../memory.js');
const SITE = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/', url = (id) => ({ evidence_photo_url: SITE + id + '.jpg' }), cover = (d) => pick(d).photos.cover;
const say = (t1, t2, sub = '', more = {}) => post(DIET, { job_id: 'IG-1_a', slide1: { headline_line1: t1, headline_line2: t2, subcopy_line1: sub }, ...more });
const KNEE = { pillar: '관절·통증', body_part: '무릎·발목' }, KNEES = ['hands', 'stairs', 'sleeve', 'path', 'desk', 'floor'].map((x) => 'knee_' + x), BACKS = ['office_back', 'bed_back', 'sink_back'];
const words = (id) => { const x = PHOTOS['scene_' + id]; return { strong: new RegExp(x.words || '(?!)'), any: new RegExp([x.words, x.hints].filter(Boolean).join('|') || '(?!)') }; };
// 글을 차례로 그린다. 그릴 때마다 무엇을 썼는지 적어 두고, 다음 글을 그릴 때 보여 준다
const run = (posts, used = []) => posts.map((d) => { const x = { ...d, used: [...used] }, p = pick(x); used.push(record(x)); return p; });
const same = (n, base, kind = 'IG') => Array.from({ length: n }, (_, i) => ({ ...base, job_id: `${kind}-${100 + i}_x` }));

test('표지 사진은 제목과 그 아래 글에 나온 것을 따른다', () => {
  for (const [d, ...want] of [
    [say('새해 떡국,', '떡부터 먹지 마세요', '떡국을 끊지 말고, 먹는 순서를 바꿔 보세요.'), 'tteokguk'],
    [say('탄수화물 끊었더니', '2주 만에 터졌어요', '밤 11시에 치킨이랑 라면까지요.'), 'fried_chicken', 'ramen_night'],
    [say('회식한 다음 날,', '굶지 마세요', '체중계에 놀라 굶으면 저녁에 더 크게 무너져요.'), 'kbbq_dinner'],
    [say('올라갈 땐 계단,', '내려올 땐 엘리베이터', '무릎이 시큰한데 살은 빼야 한다면 이렇게 시작해 보세요.', KNEE), 'apartment_stairs', 'subway_stairs', 'knee_stairs'],
    [say('운동 후 무릎 아플 때,', '손 위치로 가르세요', '허벅지 근육통과 무릎 손상은 달라요.', KNEE), 'knee_hands', 'knee_path', 'knee_sleeve'], // 운동복을 입은 사진이 먼저다
    [say('계단만 내려가면 무릎이', '시큰거린다면', '', KNEE), 'knee_stairs'],
    [say('120kg에 매일 뛰었더니', '무릎부터 망가졌어요', '환자에게는 뛰지 말라던 물리치료사가요.', KNEE), 'knee_path'],
    [say('회사에서 앉아만 있는데', '왜 무릎이 아플까요', '', KNEE), 'knee_desk'],
    [say('바닥에서 일어날 때', '손부터 짚는다면', '', KNEE), 'knee_floor'],
    [say('무릎 보호대,', '이럴 때만 차세요', '', KNEE), 'knee_sleeve'],
    [say('양말 신을 때', '숨이 찬다면', '몸이 무거워진 신호예요.'), 'sock_bend'],
    [say('허리가 뻐근해서', '운동을 미뤘다면', ''), ...BACKS],
    [say('설거지만 해도', '허리가 뻐근하다면', ''), 'sink_back'],
    [say('치료가 부족해서가', '아닌 앉는 자세 때문', '치료 직후엔 개운해도 꼬리뼈로 앉으면 같은 자리가 도로 뭉쳐요. 늘어난 근육을 억지로 풀기보다 골반을 먼저 세워 주세요. 등받이 깊숙이 엉덩이를 넣고, 두 발은 바닥에 붙여요. 이렇게 한 시간마다 한 번씩만 다시 앉아도 허리가 쉬어요.'), 'office_back'], // 제목의 말이 바로 아래 글의 말과 이어질 때
    [say('허리 둘레부터', '재 보세요', '체중계보다 먼저 바뀌어요.'), 'belt_holes'],
    [say('무릎이 걱정이라면,', '경사를 먼저 올리세요', '', KNEE), 'treadmill_incline'],
    [say('120kg 땐 뛰지 말고', '구간별로 빼세요', '과체중일 때 매일 뛰면 무릎 연골이 먼저 닳아요.'), 'running_track'],
  ]) assert.ok(want.includes(cover(d).replace('scene_', '')), `${d.slide1.headline_line1} → ${cover(d)}`);
});

test('2장과 5장은 그 장의 글에 맞춰 고른다', () => {
  const d = say('살 빼기 전에', '이것부터 보세요', '', { slide2: { headline_line1: '밤마다 냉장고', headline_line2: '앞에 섰다면', body_line1: '배고파서가 아닐 수 있어요.' }, slide5: { principle_line1: '운동화 끈부터', principle_line2: '묶어 보세요.', footer_note: '시작이 쉬워져요.' } }), p = pick(d).photos;
  assert.equal(p.scene, 'scene_fridge_night'); assert.equal(p.say, 'scene_shoelaces');
});

test('같은 이야기가 이어져도 열두 글 안에서는 표지 사진이 겹치지 않는다', () => {
  for (const base of [DIET, post(DIET, KNEE), post(DIET, { pillar: '안전운동', body_part: '하체' }), post(DIET, { pillar: '관절·통증', body_part: '허리·골반' })]) {
    const all = run(same(40, base)).map((p) => p.photos.cover);
    all.forEach((x, i) => assert.ok(!all.slice(Math.max(0, i - 12), i).includes(x), `${base.pillar} ${base.body_part}: ${i}번째 ${x}`));
  }
});

test('안쪽 장과 마지막 장은 바로 앞 다섯 글에서 쓴 사진을 피하고, 표지는 바로 앞 글에서 쓴 사진을 피한다', () => {
  const all = run(same(24, DIET)).map((p) => Object.values(p.photos)), seen = (i, n) => all.slice(Math.max(0, i - n), i).flat(); assert.ok(new Set(all.map((x) => x.at(-1))).size >= 6, '마지막 장 사진');
  all.forEach(([cover, ...inner], i) => { assert.ok(!seen(i, 1).includes(cover), `${i}번째 표지 ${cover}`); for (const id of inner) assert.ok(!seen(i, 5).includes(id), `${i}번째 ${id}`); });
});

test('같은 글을 다시 그리면 다른 사진이 나온다', () => {
  const d = say('운동 후 무릎 아플 때,', '손 위치로 가르세요', '', { ...KNEE, job_id: 'IG-7_a' }), seen = run([d, { ...d, job_id: 'IG-7_b' }, { ...d, job_id: 'IG-7_c' }]).map((p) => p.photos.cover);
  assert.ok(seen.every((x) => KNEES.includes(x.replace('scene_', ''))), seen.join()); assert.equal(new Set(seen).size, 3, seen.join());
});

// 우리 글은 무릎이 먼저 아픈 사람 이야기가 많다. 무릎 사진이 한 장뿐이면 표지가 또 같아진다
test('무릎이 아픈 글이 여섯 번 이어지면 무릎 사진 여섯 장이 한 번씩 나온다', () => {
  const seen = run(same(6, say('운동 후 무릎 아플 때,', '손 위치로 가르세요', '', KNEE))).map((p) => p.photos.cover.replace('scene_', '')); assert.deepEqual([...seen].sort(), [...KNEES].sort());
});

// 아픈 곳을 짚은 사진은 그 부위 이야기에만 어울린다
test('무릎이나 허리를 짚은 사진은 목 글, 음식 글, 안 아픈 걷기 글에 나오지 않는다', () => {
  const walk = say('밥 먹고 10분만', '걸어 보세요', '걷기는 식후가 좋아요.', { pillar: '안전운동', body_part: '하체' }), stairs = say('계단 오르기,', '이렇게 시작하세요', '한 층부터요.', { pillar: '안전운동', body_part: '하체' }), morning = say('아침에 일어나서', '물부터 드세요', '자고 일어나면 몸이 말라 있어요.'), desk = say('8시간 앉아 있으면', '살이 찌는 까닭', '사무실에서 할 일이 있어요.'), joint = post(NECK, { slide2: { body_line1: '목 관절이 굳으면 등이 대신 버텨요.' } });
  for (const base of [NECK, joint, DIET, walk, stairs, morning, desk]) { const seen = run(same(30, base)).flatMap((p) => Object.values(p.photos)).map((x) => x.replace('scene_', '')); for (const id of [...KNEES, ...BACKS, 'sock_bend', 'knee_ice']) assert.ok(!seen.includes(id), base.slide1.headline_line1 + ' → ' + id); }
  assert.match(cover(stairs), /apartment_stairs|subway_stairs/); assert.match(cover(morning), /morning_water|morning_bed/);
});

test('글이 표지 사진을 따로 적었으면 최근에 썼더라도 그대로 쓴다. 본인 체중계 사진도 그렇다', () => {
  for (const id of ['scene_office_desk_posture', 'real_scale_120to78']) { const d = say('떡국 한 그릇,', '이렇게 드세요', '', url(id)); assert.deepEqual(run([d, { ...d, job_id: 'IG-2_a' }, { ...d, job_id: 'IG-2_b' }]).map((p) => p.photos.cover), [id, id, id]); }
  const own = say('120kg에서', '78kg까지', '', { ...url('real_scale_120to78'), slide2: { photo_asset_id: 'real_scale_120to78' } }); assert.equal(cover(own), 'real_scale_120to78');
});

// 안티그래비티는 릴스마다 예전 열 장 가운데 하나를 적는다. n8n은 그것을 표지 칸에도 옮겨 적으니, 둘이 같으면 참고만 한다
test('표지 칸과 2장이 같은 사진을 적었으면 참고만 한다. 글에 더 맞는 사진이 있거나 최근에 썼으면 바꾼다', () => {
  const hint = (d, id = 'scene_foamroller_mat') => post(d, { ...url(id), slide2: { photo_asset_id: id } });
  assert.equal(cover(hint(say('치킨 먹은 다음 날', '이렇게 하세요'))), 'scene_fried_chicken');
  const plain = hint(say('이것부터', '바꿔 보세요', '', { slide2: { headline_line1: '', headline_line2: '', body_line1: '' } })); assert.equal(cover(plain), 'scene_foamroller_mat');
  assert.notEqual(run([plain, { ...plain, job_id: 'IG-9_a' }])[1].photos.cover, 'scene_foamroller_mat');
});

test('지난 기록이 없거나 깨졌어도 그린다. 그때도 글마다 다른 사진이 나온다', () => {
  for (const used of [undefined, null, {}, 'x', [null, 3, {}, { row: 'IG-1' }]]) assert.ok(PHOTOS[cover({ ...DIET, used })]);
  const bare = { pillar: '대사·식단', body_part: '전신·대사', slide1: { headline_line1: '이것부터', headline_line2: '바꿔 보세요' } }; assert.ok(new Set(same(30, bare).map(cover)).size >= 8);
});

// 12/31 릴스에서 "무거울수록" 속의 "거울"이 벨트 사진을 불렀다. 우리 글 전체에서 찾은 것들이다
test('다른 낱말 속에 우연히 든 글자나 뜻이 다른 말은 사진을 부르지 않는다', () => {
  for (const [id, ...list] of [
    ['belt_holes', '몸이 무거울수록', '안전벨트를 매고'], ['ramen_night', '무릎이 걱정이라면', '모자라면 두부를 더'], ['running_track', '혈당 널뛰기를 막는', '철봉에 매달리면', '저녁에 달려 있어요', '가장 뛰어난 방법'],
    ['blank_notebook', '기본적으로 이렇게', '생리학적으로 없어요', '적어도 두 번은'], ['bread_coffee', '아픈 부위 과자극 금지', '배가 빵빵해요'], ['box_lift', '힘들 때 하는 말', '잠들 때까지', '얼마나 덜 무거운지부터'],
    ['treadmill_incline', '골반 후방경사 때문', '골반이 후방 경사로'], ['knee_ice', '물만 들이부었는데', '부기가 빠지면', '숨을 내쉬면서', '쉬운 방법'], ['shoelaces', '이 습관 하나가', '3개월이 지나가면'], ['gym_bag_door', '딱 하나가 바뀌면'],
    ['floor_sitting', '손바닥만큼', '발바닥 전체로'], ['window_stretch', '하나씩 살펴보면', '굳이 안 해도'], ['park_walking_path', '폰만 보는 시간', '허리둘레만 보는 게'], ['office_desk_posture', '새해 목표', '손목에만', '부기가 가라앉으면'],
    ['bathroom_scale', '한쪽 다리에 체중을 실어', '체중의 2배', '체중 부하 운동'], ['night_drive', '앞쪽 허벅지가 브레이크를 밟아'], ['subway_strap', '벽에 등을 대고 서서'], ['sofa_phone', '바닥에 누워서 무릎을 세워요'], ['kbbq_dinner', '고혈압이 있다면'],
    ['knee_hands', '고관절을 접어요'], ['apartment_stairs', '혈당이 확 오르는', '체중계에 올라가요'], ['chair_stand', '아침에 일어나자마자'],
  ]) for (const t of list) assert.ok(!words(id).any.test(t), id + ' ← ' + t);
});

test('바로 떠올라야 하는 말은 그대로 부른다', () => {
  for (const [id, ...list] of [
    ['belt_holes', '허리 둘레', '바지가 헐렁', '뱃살부터'], ['ramen_night', '치킨이랑 라면까지', '밤에 컵라면'], ['running_track', '매일 뛰었더니', '달리기 전에', '무작정 뛰면', '달리면 무릎이'], ['blank_notebook', '이렇게 적어 보세요', '새해 목표', '적지 마세요'],
    ['bread_coffee', '빵이랑 면', '과자 한 봉지'], ['box_lift', '무거운 짐을', '상자를 들 때'], ['treadmill_incline', '경사를 먼저', '트레드밀 경사'], ['knee_ice', '무릎이 부었다면', '얼음찜질', '무릎이 붓거나'], ['shoelaces', '신발 끈 묶을 때'],
    ['bathroom_scale', '체중계 숫자', '몸무게가 안 빠져요', '체중이 그대로라면'], ['subway_strap', '오래 서 있으면', '지하철에서'], ['sofa_phone', '소파에서 폰만', '누워서 폰'], ['kbbq_dinner', '회식한 다음 날'], ['chair_stand', '의자에서 일어설 때', '앉았다 일어나기'],
  ]) for (const t of list) assert.ok(words(id).strong.test(t), id + ' ← ' + t);
});

test('철이 지난 사진은 쓰지 않는다', () => {
  const d = say('추운 겨울,', '눈길 걸을 때', '퇴근길 산책이라면', KNEE); assert.equal(cover({ ...d, month: 1 }), 'scene_winter_path');
  for (const month of [5, 7, 9]) { const seen = run(same(30, { ...d, month })).flatMap((p) => Object.values(p.photos)); for (const id of ['scene_winter_path', 'scene_night_walk']) assert.ok(!seen.includes(id), month + '월 ' + id); }
});

test('본인 사진은 글이 적었을 때만 나온다', () => { for (const base of [DIET, BACK, NECK]) assert.ok(!run(same(60, base)).flatMap((p) => Object.values(p.photos)).includes('real_scale_120to78')); });

// 뼈 그림 표지도 목·허리 글마다 똑같다
test('뼈 그림 표지가 최근 네 글 안에 있었으면 표지만 사진으로 바꾼다. 안쪽은 그대로 뼈 그림이다', () => {
  const page = (h, n) => h.split(`<section id="p${n}"`)[1].split('</section>')[0], used = [{ row: 'IG-0', cover: 'bone_back' }], again = { ...BACK, job_id: 'IG-5_a', used };
  for (const f of [card, reel]) { const h = f(again).html; assert.match(page(h, 1), /class="photo"/); assert.doesNotMatch(page(h, 1), /class="plate|class="line"/); assert.match(page(h, 3), /class="plate/); assert.match(h, /"trace":false/); }
  assert.equal(pick(again).zone, 'back'); assert.equal(record(again).cover, cover(again));
  for (const u of [undefined, [{ row: 'IG-0', cover: 'bone_neck' }], [...used, ...[1, 2, 3, 4].map((i) => ({ row: 'IG-' + i, cover: 'scene_gukbap' }))]]) { const d = { ...BACK, job_id: 'IG-5_a', used: u }; assert.equal(cover(d), undefined); assert.match(page(card(d).html, 1), /class="plate/); assert.equal(record(d).cover, 'bone_back'); }
});

test('목소리 릴스가 표지의 고리에 이름표를 붙이면 뼈 그림 표지를 지킨다', () => {
  const d = { ...NECK, job_id: 'REEL-5_a', render_mode: 'reel', used: [{ row: 'IG-0', cover: 'bone_neck' }] }; assert.ok(cover(d)); assert.equal(cover({ ...d, narration: TALK }), undefined);
  assert.ok(cover({ ...d, narration: { ...TALK, marks: TALK.marks.filter((m) => m.scene > 1) } }));
});

test('감량 이야기 릴스는 표지만 늘 본인 사진이고, 안쪽과 끝은 바뀐다', () => {
  const all = run(same(6, STORY, 'REEL')).map((p) => p.photos); assert.ok(all.every((p) => p.cover === 'real_scale_120to78')); assert.ok(new Set(all.map((p) => p.scene)).size >= 4); assert.ok(new Set(all.map((p) => p.end)).size >= 4);
  for (const p of all) assert.ok(reel({ ...STORY, job_id: 'x' }).html.includes('real_scale_120to78')); const d = { ...STORY, job_id: 'REEL-1_a' }; for (const id of Object.values(pick(d).photos)) assert.ok(reel(d).html.includes(id), id);
});

test('사진 목록: 이름은 n8n이 받는 모양이고, 크기가 맞고, 낱말을 읽을 수 있고, 주제마다 여유가 있다', () => {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../assets/catalog.json'), 'utf8')).photos, dir = path.join(__dirname, '../../../assets'); assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  // JPEG 머리에 적힌 크기
  const size = (b) => { for (let i = 2; i < b.length;) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; } };
  for (const x of list) { assert.match(x.id, /^(scene_[a-z_]+|real_scale_120to78)$/); assert.equal(x.filename, x.id + '.jpg'); assert.equal(x.url, SITE + x.filename); const b = fs.readFileSync(path.join(dir, x.filename)); assert.deepEqual(size(b), [x.width, x.height], x.id); assert.ok(b.length < 500e3, x.id); assert.ok(x.dim > .5 && x.dim <= 2.2 && x.focus[0] > 0 && x.focus[0] < x.width, x.id); new RegExp(x.words); new RegExp(x.hints); assert.ok(x.look, x.id); }
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort(), list.map((x) => x.filename).sort());
  for (const [k, n] of [['food', 10], ['walk', 7], ['knee', 8], ['desk', 6], ['gym', 8], ['end', 10]]) assert.ok(list.filter((x) => x.topics.includes(k) && !x.months).length >= n, k);
});
