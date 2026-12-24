// 밖에서 지켜보기 시험. 깃허브는 가짜가 대신한다: node --test watch/alive.test.js
const test = require('node:test'), assert = require('node:assert/strict'), { look } = require('./alive.js');
const kst = (s) => Date.parse(s + '+09:00'), A = 'a'.repeat(40), B = 'b'.repeat(40);
// branch: 가지 이름 → { sha, message, at }
const world = (branch = {}) => { const said = []; let n = 0, made = {}; const api = async (method, path, body) => {
  let m; if (method === 'GET' && (m = path.match(/^\/commits\/(.+)$/))) { const b = branch[m[1]]; if (!b) throw Object.assign(new Error('Not Found'), { status: 422 }); return { sha: b.sha, commit: { message: b.message, committer: { date: new Date(b.at).toISOString() } } }; }
  if (method === 'POST' && path === '/git/commits') { const sha = 'c'.repeat(39) + ++n; made[sha] = body.message; assert.deepEqual(body.parents, []); return { sha }; }
  if (method === 'PATCH' && (m = path.match(/^\/git\/refs\/heads\/(.+)$/))) { if (!branch[m[1]]) throw Object.assign(new Error('Reference does not exist'), { status: 422 }); assert.equal(body.force, true); branch[m[1]] = { sha: body.sha, message: made[body.sha], at: 0 }; return {}; }
  if (method === 'POST' && path === '/git/refs') { branch[body.ref.replace('refs/heads/', '')] = { sha: body.sha, message: made[body.sha], at: 0 }; return {}; }
  throw new Error('모르는 부름: ' + method + ' ' + path); };
  return { api, branch, said, go: async (at, o = {}) => { const lines = [], ok = await look({ api, now: kst(at), say: (x) => lines.push(x), ...o }); said.push(...lines); return { ok, text: lines.join('\n') }; } }; };

test('표시가 새것이면 조용히 지나간다', async () => { const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), r = await w.go('2026-12-24T15:23:00'); assert.equal(r.ok, true); assert.match(r.text, /잘 돌고 있어요/); assert.equal(w.branch['alive-told'], undefined); });
test('두 시간 넘게 표시가 없으면 실패해서 메일이 가게 하고, 언제부터인지와 할 일을 적는다', async () => {
  const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), r = await w.go('2026-12-24T16:23:00');
  assert.equal(r.ok, false); assert.match(r.text, /^::error/m); assert.match(r.text, /12\/24 14:00/); assert.match(r.text, /로그인/); assert.doesNotMatch(r.text, /undefined|NaN/); assert.match(w.branch['alive-told'].message, new RegExp(A));
});
test('같은 일로 매시간 메일을 보내지 않고, 하루가 지나도 그대로면 한 번 더 알린다', async () => {
  const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), out = []; for (let k = 0; k < 50; k++) out.push((await w.go(new Date(kst('2026-12-24T14:23:00') + k * 36e5 + 9 * 36e5).toISOString().slice(0, 19))).ok ? '' : k);
  assert.deepEqual(out.filter((x) => x !== ''), [2, 26]);
});
test('다시 켜졌다가 또 꺼지면 새로 알린다', async () => { const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }); assert.equal((await w.go('2026-12-24T16:23:00')).ok, false); w.branch.alive = { sha: B, message: 'alive', at: kst('2026-12-24T18:00:00') }; assert.equal((await w.go('2026-12-24T18:23:00')).ok, true); assert.equal((await w.go('2026-12-24T20:23:00')).ok, false); });
test('표시가 아직 한 번도 없으면 알리지 않는다', async () => { const r = await world().go('2026-12-24T16:23:00'); assert.equal(r.ok, true); assert.match(r.text, /아직/); });
test('알렸다는 표시를 못 남겨도 메일은 가게 한다', async () => { const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), api = (m, p, b) => (m === 'GET' ? w.api(m, p, b) : Promise.reject(new Error('403'))); assert.equal((await w.go('2026-12-24T16:23:00', { api })).ok, false); });
test('깃허브가 답을 안 해서 표시를 못 읽은 것은 꺼진 것으로 치지 않는다', async () => { const r = await world().go('2026-12-24T16:23:00', { api: () => Promise.reject(Object.assign(new Error('Server Error'), { status: 502 })) }); assert.equal(r.ok, true); assert.match(r.text, /못 읽었어요/); });
test('시험으로 누르면 메일이 오는지 보게 일부러 실패한다', async () => { const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), r = await w.go('2026-12-24T14:23:00', { trial: true }); assert.equal(r.ok, false); assert.match(r.text, /시험/); assert.equal(w.branch['alive-told'], undefined); });
