// 어느 글에 어느 사진을 썼는지 적어 둔다. gh-pages 가지의 photos.json이고, 다음 글을 그릴 때 render.js --used로 읽는다
// 올릴 때: node renderer/look/memory.js <gh-pages 폴더> <방금 그린 manifest.json>
const fs = require('fs'), path = require('path'), { rowOf } = require('./choose.js'), { pick, T } = require('./pick.js');
const KEEP = 120;
// 이 글에 쓴 사진: 표지·2장·5장·끝. 뼈 그림 표지는 bone_neck·bone_back, 밖에서 받은 사진은 own
const shown = (d) => { const { zone, photos } = pick(d); return Object.fromEntries(Object.entries({ cover: 'bone_' + zone, ...photos }).filter(([, x]) => x).map(([k, x]) => [k, typeof x === 'string' ? x : 'own'])); };
const record = (d) => ({ row: rowOf(T(d.job_id)), job: T(d.job_id), ...shown(d) });
function read(file) { try { const { posts } = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(posts) ? posts.filter((p) => p && typeof p === 'object') : []; } catch { return []; } }
function add(list, m) { if (!m || !m.job_id || !m.photos || !m.photos.cover) return list; return [...list.filter((p) => p.job !== m.job_id), { row: rowOf(m.job_id), job: m.job_id, at: m.rendered_at, ...m.photos }].slice(-KEEP); }
module.exports = { rowOf, shown, record, read, add };
if (require.main === module) {
  const [dir, man] = process.argv.slice(2), f = path.join(dir, 'photos.json'), was = read(f), now = add(was, JSON.parse(fs.readFileSync(man, 'utf8')));
  if (now !== was) { fs.writeFileSync(f, `{"posts":[\n${now.map((p) => JSON.stringify(p)).join(',\n')}\n]}\n`); console.log('[사진 기록]', JSON.stringify(now.at(-1))); }
}
