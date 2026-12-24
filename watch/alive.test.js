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
test('한 시간 반 넘게 표시가 없으면 실패해서 메일이 가게 하고, 언제부터인지와 할 일을 적는다', async () => {
  const w = world({ alive: { sha: A, message: 'alive', at: kst('2026-12-24T14:00:00') } }), r = await w.go('2026-12-24T15:31:00');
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

// n8n은 한 시간마다 표시를 남기면서 이 작업을 부르고, 불린 작업은 1시간 40분을 기다렸다가 본다(alive-wait 환경의 대기 시간)
const WAIT = 100, run = async (marks) => { const w = world({}), out = []; for (const m of marks) { const seen = kst(`2026-12-24T${m}:00`) + WAIT * 6e4, last = marks.filter((x) => kst(`2026-12-24T${x}:00`) <= seen).pop(); w.branch.alive = { sha: last.replace(':', '').padEnd(40, 'f'), message: 'alive', at: kst(`2026-12-24T${last}:00`) }; out.push((await w.go(new Date(seen + 9 * 36e5).toISOString().slice(0, 19))).ok); } return out; };
test('표시가 끊기면 마지막에 불린 것 하나만 실패한다. 몇십 분 늦은 표시로는 실패하지 않는다', async () => {
  assert.deepEqual(await run(['10:00', '11:00', '12:00', '13:00']), [true, true, true, false]);
  assert.deepEqual(await run(['10:00', '11:30', '12:30', '13:50']), [true, true, true, false]);
});
const yml = (name) => require('node:fs').readFileSync(__dirname + '/../.github/workflows/' + name, 'utf8').replace(/\r/g, '');
test('깃허브의 예약에 기대지 않고, 불리면 기다렸다가 본다', () => {
  const y = yml('alive.yml');
  assert.match(y, /repository_dispatch:\n\s+types: \[alive\]/); assert.match(y, /name: \$\{\{ github\.event_name == 'repository_dispatch' && 'alive-wait' \|\| 'alive-now' \}\}\n\s+deployment: false/);
  assert.doesNotMatch(y, /^concurrency:/m); // 묶어 두면 앞의 것이 기다리는 동안 다음 것이 밀리거나 지워진다
});
test('깃허브가 60일 규칙으로 예약 작업을 꺼도 불러서 보는 쪽은 안 꺼지게, 예약은 다른 파일에 둔다', () => {
  assert.doesNotMatch(yml('alive.yml'), /^\s+schedule:|cron:/m); const c = yml('alive-cron.yml'); assert.match(c, /^\s+schedule:\n\s+- cron: "23 \* \* \* \*"$/m);
  assert.doesNotMatch(c, /repository_dispatch|environment:/); const last = (y) => y.trim().split('\n').pop().trim(), name = (y) => y.match(/^name: (.+)$/m)[1]; assert.equal(last(c), 'run: node watch/alive.js'); assert.equal(last(yml('alive.yml')), last(c)); assert.equal(name(c), name(yml('alive.yml')));
});
