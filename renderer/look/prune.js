// 올린 지 60일이 넘은 그림을 지운다. 인스타와 유튜브에 올라간 것은 그쪽에 따로 있어서 그대로다
// 쓰는 법: node renderer/look/prune.js <gh-pages 폴더> <방금 그린 번호>
// 갓 받은 폴더는 파일 시각이 모두 '방금'이라 시각으로는 못 가린다. 깃에 적힌, 그 폴더를 마지막으로 올린 날로 센다
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

function old(dir, { keep = '', days = 60, now = Date.now() } = {}) {
  const jobs = path.join(dir, 'jobs'); if (!fs.existsSync(jobs)) return [];
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim(), last = (id) => Number(git('log', '-1', '--format=%ct', '--', 'jobs/' + id)) * 1000;
  if (git('rev-parse', '--is-shallow-repository') === 'true') return []; // 지난 기록이 없으면 언제 올린 것인지 알 수 없다. 모르면 지우지 않는다
  return fs.readdirSync(jobs, { withFileTypes: true }).filter((x) => x.isDirectory() && x.name !== keep).map((x) => x.name).filter((id) => { const t = last(id); return t > 0 && now - t > days * 864e5; });
}
module.exports = { old };
if (require.main === module) { const [dir, keep] = process.argv.slice(2); for (const id of old(dir, { keep })) { fs.rmSync(path.join(dir, 'jobs', id), { recursive: true, force: true }); console.log('[정리] 60일이 넘은 그림:', id); } }
