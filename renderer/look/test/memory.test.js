// 어느 글에 어느 사진을 썼는지 적어 두는 곳(gh-pages의 photos.json)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { NECK, DIET, post } = require('./post.js'), { card } = require('../card.js'), { manifest } = require('../render.js'), { reelManifest } = require('../reel.js'), { rowOf, record, read, add } = require('../memory.js'), { pick } = require('../pick.js');
const tmp = (f) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mem-')); try { return f(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); } };

test('그림 번호에서 글 번호를 읽는다', () => { for (const [a, b] of [['IG-2026-012_fh9qs', 'IG-2026-012'], ['REEL-2026-007_hsap1', 'REEL-2026-007'], ['T-1', 'T-1'], ['', '']]) assert.equal(rowOf(a), b); });

test('쓴 사진을 자리마다 적는다. 뼈 그림과 밖에서 받은 사진은 이름을 붙여 적는다', () => {
  const d = { ...DIET, job_id: 'IG-3_ab' }; assert.deepEqual(record(d), { row: 'IG-3', job: 'IG-3_ab', ...pick(d).photos }); assert.equal(record({ ...NECK, job_id: 'IG-4_a' }).cover, 'bone_neck');
  assert.equal(record({ ...d, photo: { src: 'data:image/jpeg;base64,AAAA' } }).cover, 'own');
});

test('결과 목록에도 같은 것을 적는다', () => {
  const d = { ...DIET, job_id: 'IG-3_ab' }, r = post(DIET, { render_mode: 'reel', job_id: 'REEL-3_ab' });
  assert.deepEqual(manifest(d, card(d).pages, 'https://x.test/', { kb: {}, notes: [] }).photos, pick(d).photos); const m = reelManifest(r, 'https://x.test/', { mb: 1, notes: [] }); assert.deepEqual(m.photos, pick(r).photos); assert.deepEqual(Object.keys(m.photos), ['cover', 'scene', 'end']);
});

test('차례대로 덧붙이고, 같은 그림 번호는 한 번만 남기고, 120개까지만 남긴다', () => {
  const m = (i, more = {}) => ({ job_id: `IG-${i}_a`, status: 'ok', rendered_at: '2026-12-31T00:00:00.000Z', photos: { cover: 'scene_gukbap', scene: 'scene_shoelaces' }, ...more });
  let list = add([], m(1)); assert.deepEqual(list, [{ row: 'IG-1', job: 'IG-1_a', at: '2026-12-31T00:00:00.000Z', cover: 'scene_gukbap', scene: 'scene_shoelaces' }]);
  list = add(add(list, m(2)), m(1, { photos: { cover: 'scene_tteokguk' } })); assert.deepEqual(list.map((x) => [x.job, x.cover]), [['IG-2_a', 'scene_gukbap'], ['IG-1_a', 'scene_tteokguk']]);
  for (let i = 3; i < 200; i++) list = add(list, m(i)); assert.equal(list.length, 120); assert.equal(list.at(-1).row, 'IG-199');
  for (const bad of [null, {}, { job_id: 'x' }, { photos: {} }]) assert.equal(add(list, bad), list);
});

test('파일이 없거나 깨졌으면 빈 목록으로 읽는다', () => tmp((dir) => {
  const f = path.join(dir, 'photos.json'); assert.deepEqual(read(f), []); for (const t of ['', '{', '{"message":"Not Found"}', '[]', 'null', '{"posts":3}']) { fs.writeFileSync(f, t); assert.deepEqual(read(f), [], t); }
  fs.writeFileSync(f, '{"posts":[{"row":"IG-1","cover":"scene_gukbap"},null,7]}'); assert.deepEqual(read(f), [{ row: 'IG-1', cover: 'scene_gukbap' }]);
}));

test('올릴 때 부르면 파일에 적힌다. 사진이 없는 결과는 그냥 지나간다', () => tmp((dir) => {
  const man = path.join(dir, 'manifest.json'), go = () => execFileSync(process.execPath, [path.join(__dirname, '..', 'memory.js'), dir, man], { encoding: 'utf8' }), f = path.join(dir, 'photos.json');
  fs.writeFileSync(man, JSON.stringify({ job_id: 'IG-8_q', rendered_at: 'r', photos: { cover: 'scene_gukbap', scene: 'scene_shoelaces', say: 'scene_half_rice', end: 'scene_city_dawn' } })); go(); go();
  assert.deepEqual(read(f), [{ row: 'IG-8', job: 'IG-8_q', at: 'r', cover: 'scene_gukbap', scene: 'scene_shoelaces', say: 'scene_half_rice', end: 'scene_city_dawn' }]); assert.equal(fs.readFileSync(f, 'utf8').split('\n').filter((x) => x.includes('"row"')).length, 1);
  fs.writeFileSync(man, JSON.stringify({ job_id: 'KEY-1', status: 'ok' })); go(); assert.equal(read(f).length, 1);
}));

// 작업 서버: 그리기 전에 지난 기록을 읽어 건네고, 올릴 때(main에서만) 적는다. 못 읽거나 못 적어도 그림은 나간다
test('작업 파일이 기록을 읽어 건네고, 올릴 때만 적는다', () => {
  const yml = fs.readFileSync(path.join(__dirname, '../../../.github/workflows/render-carousel.yml'), 'utf8').replace(/\r\n/g, '\n'), steps = yml.split('\n      - name: ').slice(1), at = (re) => steps.findIndex((s) => re.test(s)), read = at(/contents\/photos\.json\?ref=gh-pages/), draw = at(/render\.js/), put = at(/memory\.js "\$WORK" \/tmp\/rendered_job\/manifest\.json \|\|/);
  assert.ok(read >= 0 && read < draw && draw < put); assert.match(steps[read], /> \/tmp\/photos\.json \|\|/); assert.match(steps[draw], /--used \/tmp\/photos\.json/); assert.match(steps[put], /if: github\.ref == 'refs\/heads\/main'/); assert.ok(steps[put].indexOf('memory.js') < steps[put].indexOf('add -A'));
});
