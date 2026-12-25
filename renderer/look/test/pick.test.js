const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs');
const { NECK, BACK, DIET, post } = require('./post.js'), { pick, photoOf, PHOTOS } = require('../pick.js');

test('목 글은 목 그림, 허리 글은 허리 그림, 나머지는 사진으로 그린다', () => {
  assert.equal(pick(NECK).zone, 'neck');
  assert.equal(pick(BACK).zone, 'back');
  assert.equal(pick(DIET).zone, 'photo');
  assert.equal(pick(post(NECK, { body_part: '무릎·발목' })).zone, 'photo');
});

test('목·어깨라도 어깨 이야기만 하면 목에 불을 켜지 않는다', () => {
  const shoulder = post(NECK, { slide1: { headline_line1: '운동 끝난 직후,', headline_line2: '어깨를 도로 접고 있어요.', subcopy_line1: '벤치 위 자세가 되돌려요.' }, slide3: { headline_line1: '어깨가 말리면', headline_line2: '앞쪽이 짧아져요' }, slide5: { principle_line1: '운동 목표보다', principle_line2: '끝난 뒤가 먼저예요.' } });
  assert.equal(pick(shoulder).zone, 'photo');
});

test('허리·골반이라도 허리 이야기가 없으면 허리에 불을 켜지 않는다', () => {
  const hip = post(BACK, { slide1: { headline_line1: '골반이 틀어졌다면', headline_line2: '다리부터 보세요', subcopy_line1: '골반은 다리를 따라가요.' }, slide3: { headline_line1: '골반이 기울면', headline_line2: '다리가 달라 보여요' }, slide5: { principle_line1: '골반은 결과예요', principle_line2: '다리가 먼저예요' } });
  assert.equal(pick(hip).zone, 'photo');
});

test('원인으로 가는 선은 글에 그 부위가 나올 때만 긋는다', () => {
  assert.equal(pick(NECK).cause, true);
  const only = post(NECK, { slide1: { headline_line1: '목이 뻐근할 때,', headline_line2: '베개부터 보세요.', subcopy_line1: '높은 베개는 목을 꺾어요.' }, slide3: { headline_line1: '베개가 높으면', headline_line2: '목이 꺾여요' }, slide5: { principle_line1: '목은 밤에도', principle_line2: '쉬어야 해요.', footer_note: '낮은 베개가 편해요.' } });
  assert.equal(pick(only).zone, 'neck'); assert.equal(pick(only).cause, false);
});

test('물음의 그림은 물음이 그 이야기일 때만 쓴다', () => {
  assert.equal(pick(NECK).ask, 'shoulders');
  assert.equal(pick(BACK).ask, 'sitting');
  assert.equal(pick(post(NECK, { slide6: { question_line1: '하루에 휴대폰을', question_line2: '몇 번 보세요?', opt1_title: '자주 봐요', opt2_title: '가끔 봐요' } })).ask, '');
  assert.equal(pick(DIET).ask, '');
});

test('글에 적힌 사진을 쓰고, 한 편 안에서 같은 사진을 두 번 쓰지 않는다', () => {
  const site = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/', d = post(DIET, { evidence_photo_url: site + 'scene_morning_water_coffee.jpg' }), p = pick(d).photos;
  assert.equal(p.cover, 'scene_morning_water_coffee');
  assert.equal(new Set([p.cover, p.scene, p.say, p.end]).size, 4);
  assert.equal(pick(post(NECK, { evidence_photo_url: site + 'scene_office_desk_posture.jpg' })).photos.scene, 'scene_office_desk_posture');
  assert.equal(pick(post(NECK, { evidence_photo_url: site + 'scene_barbell_rack.jpg' })).photos.end, 'scene_kettlebell_floor');
});

// 2026-12-25: 신발 끈 이야기를 하는 장에 접시 사진이 나왔다. 2장과 5장은 글이 고른 사진이 먼저다
test('2장과 5장에 쓸 사진을 글이 고를 수 있다', () => {
  const site = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/', url = { evidence_photo_url: site + 'real_scale_120to78.jpg' };
  const p = pick(post(DIET, { ...url, slide2: { photo_asset_id: 'scene_park_walking_path' }, slide5: { photo_asset_id: 'scene_evening_tea_table' } })).photos;
  assert.deepEqual([p.cover, p.scene, p.say], ['real_scale_120to78', 'scene_park_walking_path', 'scene_evening_tea_table']);
  // 표지와 같은 사진이거나 없는 사진이면 지금까지처럼 주제에 맞춰 고른다
  const was = pick(post(DIET, url)).photos;
  for (const id of ['real_scale_120to78', 'scene_nothing', '']) assert.deepEqual(pick(post(DIET, { ...url, slide2: { photo_asset_id: id }, slide5: { photo_asset_id: id } })).photos, was, id);
  // 5장이 고른 사진을 2장이 먼저 가져가지 않는다
  const q = pick(post(DIET, { ...url, slide5: { photo_asset_id: was.scene } })).photos;
  assert.equal(q.say, was.scene); assert.equal(new Set(Object.values(q)).size, 4);
});

// 2026-12-24: 운동 글이 바벨 사진을 고르면 마지막 장에 쓸 사진이 남지 않아 그리다가 멈췄다
test('어떤 글이 어떤 사진을 골라도 자리마다 저마다 다른 사진이 있다', () => {
  const site = 'https://brainrow-lab.github.io/120to78-ig-renderer/assets/';
  for (const base of [NECK, BACK, DIET]) for (const pillar of ['관절·통증', '안전운동', '대사·식단', '소통']) for (const body_part of ['무릎·발목', '허리·골반', '골반·허리', '목·어깨', '전신·대사', '하체', '']) for (const id of [...Object.keys(PHOTOS), '']) {
    const list = Object.values(pick(post(base, { pillar, body_part, evidence_photo_url: id && site + id + '.jpg' })).photos), name = [pillar, body_part, id].join(' | ');
    assert.ok(list.every((x) => PHOTOS[x]), name + ' → ' + list); assert.equal(new Set(list).size, list.length, name + ' → ' + list);
  }
});

test('본인 체중계 사진은 글이 골랐을 때만 쓴다', () => {
  for (const d of [NECK, BACK, DIET]) assert.ok(!Object.values(pick(d).photos).includes('real_scale_120to78'));
  assert.equal(pick(post(DIET, { evidence_photo_url: 'https://x.test/assets/real_scale_120to78.jpg' })).photos.cover, 'real_scale_120to78');
});

test('밖에서 받은 사진은 받은 그대로 쓴다', () => {
  const p = pick(post(DIET, { photo: { src: 'data:image/jpeg;base64,AAAA' } })).photos;
  assert.equal(photoOf(p.cover).src, 'data:image/jpeg;base64,AAAA');
});

test('사진 목록에 있는 사진은 모두 자를 자리가 정해져 있고 파일도 있다', () => {
  const list = JSON.parse(fs.readFileSync(__dirname + '/../../../assets/catalog.json', 'utf8')).photos;
  for (const x of list) { const p = photoOf(x.id); assert.ok(p.focus && p.w === x.width && p.h === x.height, x.id); assert.ok(fs.existsSync(new URL(p.src)), x.id); }
});
