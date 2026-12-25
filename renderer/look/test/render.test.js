const test = require('node:test'), assert = require('node:assert/strict'), http = require('http');
const { NECK, DIET, STORY, post } = require('./post.js'), { card } = require('../card.js'), { manifest, readPhoto } = require('../render.js'), { reelManifest } = require('../reel.js');
const BASE = 'https://x.test/jobs/T-1', of = (d, more = {}) => manifest(d, card(d).pages, BASE + '/', { kb: {}, notes: [], ...more });

test('결과 목록은 n8n이 읽는 모양 그대로다', () => {
  const m = of(NECK);
  assert.equal(m.status, 'ok'); assert.equal(m.job_id, 'T-1'); assert.equal(m.slide_count, 7);
  assert.deepEqual(m.media_urls.map((u) => u.replace(BASE + '/', '')), ['01.mp4', '02.mp4', '03.mp4', '04.mp4', '05.mp4', '06.mp4', '07.mp4']);
  assert.deepEqual(m.media_types, Array(7).fill('VIDEO'));
  assert.equal(m.preview_thumbs[0], BASE + '/01_thumb.jpg'); assert.equal(m.preview_thumbs[1], BASE + '/02_thumb.jpg');
  assert.equal(m.slide1_motion, true); assert.equal(m.include_back_cover, true); assert.equal(m.slide2_mode, 'photo');
});

test('표지를 멈추고 마지막 장을 빼면 목록도 바뀐다', () => {
  const m = of(post(NECK, { slide1_motion: false, include_back_cover: false }));
  assert.equal(m.media_urls[0], BASE + '/01.jpg'); assert.equal(m.media_types[0], 'IMAGE'); assert.equal(m.preview_thumbs[0], BASE + '/01.jpg'); assert.equal(m.slide_count, 6); assert.equal(m.slide1_motion, false);
});

test('적힌 사진을 못 받으면 목록에 표시하고, 살펴볼 것도 함께 적는다', () => {
  const m = of(post(DIET, { evidence_photo_url: 'https://x.test/a.jpg' }), { lost: true, notes: ['3장: 글자가 겹쳐요'] });
  assert.equal(m.slide2_mode, 'other_photo'); assert.deepEqual(m.notes, ['3장: 글자가 겹쳐요']);
});

test('막대가 셋을 넘으면 앞의 셋만 그렸다고 적는다. 막대를 안 쓰는 감량 이야기는 그냥 둔다', () => {
  const four = { slide3: { bars: [...DIET.slide3.bars, { label: '넷째', value: 1 }] } }, NOTE = '3장: 막대가 4개라 앞의 3개만 그렸어요';
  assert.equal(DIET.slide3.bars.length, 3); assert.deepEqual(of(DIET).notes, []);
  assert.deepEqual(of(post(DIET, four), { notes: ['2장: 글자가 겹쳐요'] }).notes, [NOTE, '2장: 글자가 겹쳐요']);
  assert.deepEqual(reelManifest(post(DIET, four), BASE, { mb: 1, notes: [] }).notes, [NOTE]);
  assert.deepEqual(reelManifest(post(STORY, four), BASE, { mb: 1, notes: [] }).notes, []);
});

test('밖의 사진은 그림일 때만 받는다', async () => {
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(600)]), s = http.createServer((q, r) => { if (q.url === '/a.jpg') { r.setHeader('content-type', 'image/jpeg'); r.end(jpg); } else if (q.url === '/page') { r.setHeader('content-type', 'text/html'); r.end('<html>로그인</html>'.repeat(90)); } else { r.statusCode = 404; r.end(); } });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${s.address().port}`;
  try {
    assert.match((await readPhoto(at + '/a.jpg')).src, /^data:image\/jpeg;base64,/);
    assert.equal(await readPhoto(at + '/page'), null); assert.equal(await readPhoto(at + '/none'), null); assert.equal(await readPhoto(''), null);
    assert.equal(await readPhoto('https://brainrow-lab.github.io/120to78-ig-renderer/assets/scene_office_desk_posture.jpg'), null, '저장소에 있는 사진은 받지 않는다');
  } finally { s.close(); }
});
