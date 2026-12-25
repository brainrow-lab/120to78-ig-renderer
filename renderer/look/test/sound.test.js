// 릴스 소리(renderer/sound.py): 나레이션에 맞춰 늘어난 시간표를 주면 그 길이의 배경음과 효과음을 따로 만든다. 시간표가 없으면 예전 그대로다. 파이썬이 없으면 건너뛴다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const PY = process.platform === 'win32' ? 'python' : 'python3', skip = spawnSync(PY, ['--version']).status !== 0 && '파이썬이 없어요';
const make = (args) => { const r = spawnSync(PY, [path.join(__dirname, '..', '..', 'sound.py'), ...args], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
// 소리 파일을 읽는다: 길이와, t0~t1초 사이 왼쪽 소리의 크기(0~1)
const wav = (f) => { const b = fs.readFileSync(f), at = b.indexOf('data', 12, 'latin1') + 8, ch = b.readUInt16LE(22), rate = b.readUInt32LE(24), frames = (b.length - at) / (ch * 2); return { ch, rate, frames, loud: (t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * rate); i < Math.min(frames, Math.round(t1 * rate)); i++, n++) s += (b.readInt16LE(at + i * ch * 2) / 32768) ** 2; return Math.sqrt(s / Math.max(n, 1)); } }; };
const tmp = (f) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sound-')); try { f(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); } };

test('시간표를 주면 그 길이로 만들고, 배경음과 효과음을 따로 적는다. 효과음은 시간표에 적힌 때에만 난다', { skip }, () => tmp((dir) => {
  const plan = { duration: 24.5, sfx: [1.88, 2.96, 4, 9.5, 10.84, 14.1, 15.34, 20.88, 22.12], cues: [[6.2, 'ping_a'], [8.1, 'ping_b'], [12.6, 'whoosh'], [17.5, 'click']] }, f = path.join(dir, 'plan.json'), bgm = path.join(dir, 'bgm.wav'), sfx = path.join(dir, 'sfx.wav'); fs.writeFileSync(f, JSON.stringify(plan));
  assert.equal(make(['--out', bgm, '--sfx', sfx, '--plan', f, '--pillar', '관절·통증']), 'clinical_calm');
  const B = wav(bgm), S = wav(sfx); for (const w of [B, S]) { assert.equal(w.rate, 48000); assert.equal(w.ch, 2); assert.equal(w.frames, Math.round(24.5 * 48000)); }
  for (const t of [...plan.sfx, ...plan.cues.map((c) => c[0])]) assert.ok(S.loud(t, t + .1) > 1e-3, t + '초에 효과음이 없어요');
  // 원래 릴스에서 쿵 소리가 나던 7.72초에는 이제 아무 소리도 없다
  for (const t of [.5, 5.2, 7.72, 11.6, 18.5, 23.5]) assert.ok(S.loud(t, t + .2) < 1e-5, t + '초에 없어야 할 효과음이 나요');
  // 보충 표시의 소리는 원래 효과음보다 작다
  assert.ok(S.loud(6.2, 6.32) < S.loud(1.88, 2) * .75); assert.ok(S.loud(17.5, 17.56) < S.loud(15.34, 15.4) * .3);
  // 배경음은 늘어난 길이 끝까지 이어지다가 마지막에 사라지고, 쿵 소리 앞에서는 잠깐 빠진다
  assert.ok(B.loud(19, 20) > .01, '18초 뒤에 배경음이 없어요'); assert.ok(B.loud(24.45, 24.5) < 1e-3, '끝에서 안 사라져요'); assert.ok(B.loud(10.8, 11.04) < B.loud(10.2, 10.5) * .5, '쿵 소리 앞에서 음악이 안 빠져요');
}));

test('시간표가 없으면 예전처럼 18초짜리 한 파일이고, 효과음도 제자리에서 난다', { skip }, () => tmp((dir) => {
  const out = path.join(dir, 'a.wav'); assert.equal(make(['--out', out, '--pillar', '식단', '--no-bgm']), 'warm_chill');
  const S = wav(out); assert.equal(S.frames, 18 * 48000); assert.equal(fs.readdirSync(dir).length, 1);
  for (const t of [1.88, 2.96, 4, 6.38, 7.72, 10.98, 12.22, 14.38, 15.62]) assert.ok(S.loud(t, t + .1) > 1e-3, t + '초에 효과음이 없어요');
  for (const t of [.5, 5.2, 9, 13, 17]) assert.ok(S.loud(t, t + .2) < 1e-5, t + '초에 없어야 할 효과음이 나요');
}));

test('배경음을 끄면 시간표가 있어도 배경음 파일은 조용하다', { skip }, () => tmp((dir) => {
  const f = path.join(dir, 'plan.json'), bgm = path.join(dir, 'bgm.wav'), sfx = path.join(dir, 'sfx.wav'); fs.writeFileSync(f, JSON.stringify({ duration: 19, sfx: [1.88, 2.96, 4, 6.38, 7.72, 11.98, 13.22, 15.38, 16.62], cues: [] }));
  make(['--out', bgm, '--sfx', sfx, '--plan', f, '--pillar', '운동', '--no-bgm']); assert.equal(wav(bgm).loud(0, 19), 0); assert.ok(wav(sfx).loud(7.72, 7.9) > 1e-3);
}));
