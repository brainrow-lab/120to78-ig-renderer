// 밖에서 지켜보기. 글을 올리는 PC의 n8n(13 지킴이)이 한 시간에 한 번 이 저장소의 alive 가지를 새로 찍고, 1시간 40분 뒤에 이것이 돌게 부른다(alive.yml)
// 한 시간 반 넘게 안 찍혔으면 PC가 꺼졌거나 n8n이 스스로 못 살아난 것이다. PC가 통째로 멈추면 텔레그램으로는 알릴 수 없어서, 이 작업이 일부러 실패해 깃허브가 메일을 보내게 한다
// 같은 일로는 하루에 한 번만 알린다. 알린 것은 alive-told 가지에 적어 둔다
const HOUR = 36e5, LIMIT = 1.5 * HOUR, EMPTY = '4b825dc642cb6eb9a060e54bf8d69288fbee4904', p2 = (n) => String(n).padStart(2, '0');
const when = (t) => { const d = new Date(t + 9 * HOUR); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };

// true: 괜찮다(또는 이미 알렸다). false: 지금 알려야 한다
async function look({ api, now = Date.now(), say = console.log, trial = false }) {
  if (trial) { say('::error title=시험이에요::메일이 오는지 보려고 일부러 실패했어요. 할 일은 없어요.'); return false; }
  const read = async (name) => { try { return await api('GET', '/commits/' + name); } catch (e) { if (e.status === 404 || e.status === 422) return null; throw e; } };
  let alive; try { alive = await read('alive'); } catch (e) { say('깃허브가 답을 안 해서 표시를 못 읽었어요. 한 시간 뒤에 다시 봐요. ' + e.message); return true; }
  if (!alive) { say('아직 살아 있다는 표시가 없어요.'); return true; }
  const at = Date.parse(alive.commit.committer.date), off = now - at;
  if (off < LIMIT) { say(`잘 돌고 있어요. 마지막 표시 ${when(at)}`); return true; }
  const mark = `${alive.sha} ${Math.floor((off - LIMIT) / (24 * HOUR))}`, told = await read('alive-told').catch(() => null);
  if (told && told.commit.message === mark) { say(`${when(at)}부터 멈춰 있어요. 이미 메일로 알렸어요.`); return true; }
  try { const { sha } = await api('POST', '/git/commits', { message: mark, tree: EMPTY, parents: [] }); if (told) await api('PATCH', '/git/refs/heads/alive-told', { sha, force: true }); else await api('POST', '/git/refs', { ref: 'refs/heads/alive-told', sha }); } catch (e) { say('알렸다는 표시를 못 남겼어요. ' + e.message); }
  say(`::error title=자동화가 멈췄어요::글을 올리는 PC의 n8n이 ${when(at)}부터 아무 말이 없어요. 원격 데스크톱으로 PC에 들어가지는지 봐 주세요. 꺼져 있으면 켜기만 하면 돼요. 로그인하지 않아도 n8n이 2~3분 뒤에 저절로 켜져요. PC가 켜져 있는데도 이 메일이 왔으면 클로드에게 "n8n이 멈췄대, 봐줘"라고 해 주세요. 승인해 둔 글은 다음 빈 칸에 올라가요. 텔레그램 알림은 잘 오는데 이 메일만 왔다면 깃허브 토큰이 끝난 거예요.`);
  return false;
}
module.exports = { look };

if (require.main === module) {
  const base = `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}`, headers = { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'alive-watch' };
  const once = async (method, path, body) => { const r = await fetch(base + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Object.assign(new Error(`${r.status} ${method} ${path}`), { status: r.status }); return r.json(); };
  const api = async (...a) => { for (let left = 3; ; ) { try { return await once(...a); } catch (e) { if (--left < 1 || (e.status >= 400 && e.status < 500)) throw e; await new Promise((ok) => setTimeout(ok, 5000)); } } };
  look({ api, trial: process.env.TRIAL === 'true' }).then((ok) => { process.exitCode = ok ? 0 : 1; });
}
