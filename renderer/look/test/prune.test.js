// 갓 받은 폴더는 파일 시각이 모두 '방금'이라 시각으로는 오래된 그림을 못 가린다. 깃에 적힌 날로 세는지 진짜 깃으로 본다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { old } = require('../prune.js'), NOW = Date.parse('2027-03-01T00:00:00Z');

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prune-')), git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t.test', ...a], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, ...git.at } }); git.at = {};
  const put = (file, date, text = 'x') => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); git.at = { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }; git('add', '-A'); git('commit', '-q', '-m', file); };
  git('init', '-q', '-b', 'gh-pages'); return { dir, put };
}

test('마지막으로 올린 지 60일이 넘은 그림만 고른다', () => {
  const { dir, put } = site();
  try {
    put('assets/a.jpg', '2026-12-01T00:00:00Z'); put('jobs/OLD/01.jpg', '2026-12-16T00:00:00Z'); put('jobs/AGAIN/01.jpg', '2026-12-16T00:00:00Z'); put('jobs/NEW/01.jpg', '2027-01-20T00:00:00Z'); put('jobs/AGAIN/01.jpg', '2027-02-01T00:00:00Z', 'y');
    fs.mkdirSync(path.join(dir, 'jobs/NOW')); fs.writeFileSync(path.join(dir, 'jobs/NOW/01.jpg'), 'z'); // 방금 그려서 아직 깃에 없는 것
    assert.deepEqual(old(dir, { now: NOW }), ['OLD']); assert.deepEqual(old(dir, { now: NOW, keep: 'OLD' }), [], '지금 그린 번호는 지우지 않는다'); assert.deepEqual(old(dir, { now: Date.parse('2027-01-01T00:00:00Z') }), []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('지난 기록 없이 받은 폴더에서는 아무것도 고르지 않는다', () => {
  const { dir, put } = site(), copy = fs.mkdtempSync(path.join(os.tmpdir(), 'prune-'));
  try {
    put('jobs/OLD/01.jpg', '2026-10-01T00:00:00Z'); put('index.html', '2026-10-02T00:00:00Z');
    execFileSync('git', ['clone', '-q', '--depth', '1', 'file://' + dir.replace(/\\/g, '/').replace(/^(?=\w:)/, '/'), copy], { stdio: 'pipe' });
    assert.deepEqual(old(copy, { now: NOW }), []); assert.deepEqual(old(dir, { now: NOW }), ['OLD']); assert.deepEqual(old(os.tmpdir() + '/no-such-place', { now: NOW }), []);
  } finally { for (const d of [dir, copy]) fs.rmSync(d, { recursive: true, force: true }); }
});
