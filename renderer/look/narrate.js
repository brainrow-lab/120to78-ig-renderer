// 나레이션: 말 길이에 맞춰 장면을 늘리고, 소리와 표시가 나올 때를 정한다. 그리고 목소리·배경음·효과음을 한데 섞는다
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const FPS = 30, CUT = [0, 2.92, 6.34, 10.94, 14.34, 18], SFX = [1.88, 2.96, 4, 6.38, 7.72, 10.98, 12.22, 14.38, 15.62];
// 장면마다 움직임이 끝나는 때(MOVE), 다음 장면으로 넘어가는 끝부분(OUT), 말을 시작하는 때(LEAD). 말이 끝나고 TAIL초 뒤에 넘어간다
// 그래프 장면은 막대가 다 자라고 쿵 소리(1.38초)가 지난 뒤에 말한다. page.js에서 움직임의 때를 바꾸면 여기도 바꾼다
const MOVE = [2.3, 2.4, 2.9, 2.5, 2.9], OUT = [.12, .12, .12, .12, .45], LEAD = [.45, .45, 1.5, .45, .45], TAIL = .2;

// 꺾은선 [[영상의 때, 움직임의 때], …]을 따라 한쪽 때를 다른 쪽 때로 바꾼다
const walk = (map, x, a, b) => { const i = map.findIndex((p) => p[a] >= x); if (i < 1) return map.at(i)[b]; const p = map[i - 1], q = map[i]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); };
const time = (map, u) => walk(map, u, 0, 1), back = (map, t) => walk(map, t, 1, 0);

// voice: 장면마다 { words: [{ w 낱말, t 시작, d 길이 }] }. 말이 없는 장면은 그대로 둔다
function plan(voice) {
  const said = voice.map((v, i) => { const w = v && v.words && v.words.at(-1); return w ? { len: w.t + w.d } : null; });
  // 움직임은 제 속도로 보여 주고, 움직임이 끝난 뒤의 멈춘 구간만 말이 끝날 때까지 늘린다
  const len = said.map((v, i) => Math.max(CUT[i + 1] - CUT[i], v ? Math.round((LEAD[i] + v.len + TAIL + (i === 4 ? OUT[4] : 0)) * FPS) / FPS : 0)), at = len.reduce((a, n) => [...a, a.at(-1) + n], [0]);
  const map = [...len.flatMap((n, i) => [[at[i], CUT[i]], [at[i] + MOVE[i], CUT[i] + MOVE[i]], [at[i + 1] - OUT[i], CUT[i + 1] - OUT[i]]]), [at[5], CUT[5]]];
  return { total: at[5], at, map, voice: said.map((v, i) => v && { at: at[i] + LEAD[i], len: v.len }), sfx: SFX.map((t) => back(map, t)) };
}
const T = (v) => (v == null ? '' : String(v).trim());
// 글에 적힌 나레이션: 다섯 장면에 한 줄씩. 다 비어 있으면 나레이션이 없는 글이다
const lines = (d) => { const l = (d.narration || {}).lines, list = Array.from({ length: 5 }, (_, i) => T(Array.isArray(l) ? l[i] : '')); return list.some(Boolean) ? list : null; };

// 보충 표시와 꼭 적어야 하는 칸: tag 이름표(on 자리, text), pulse 고리가 번짐(on 자리), name 큰 이름과 설명(text, sub), flow 굳은 곳에서 아픈 곳으로 오르는 선, lift 가슴을 여는 화살표, mark 화면 글에 밑줄(text)
const KIND = { tag: ['on', 'text'], pulse: ['on'], name: ['text'], flow: [], lift: [], mark: ['text'] }, ONLY = { name: 2, flow: 3, lift: 4 }; // 이 표시들은 정해진 장면의 그림에 맞춘 것이다
// 표시마다 나올 때를 정한다. at에 적힌 낱말을 말하기 0.1초 전이다. 못 놓는 표시는 빼고 까닭을 적는다(결과 목록의 notes로 나간다)
function cues(p, said, list) {
  const notes = [], marks = [], names = {};
  const word = (i, w) => { const all = (said[i] && said[i].words) || [], x = all.find((k) => k.w === w) || all.find((k) => k.w.startsWith(w)); return w && x ? p.voice[i].at + x.t - .1 : null; };
  for (const m of Array.isArray(list) ? list : []) {
    const need = m && KIND[m.kind], i = need ? Number(m.scene) - 1 : -1;
    if (!need || !(i >= 0 && i < 5) || need.some((k) => !T(m[k]))) { notes.push(`나레이션: 못 알아본 표시를 뺐어요(${JSON.stringify(m).slice(0, 60)})`); continue; }
    if (ONLY[m.kind] && ONLY[m.kind] !== i + 1) { notes.push(`나레이션 ${i + 1}장면: 이 장면에는 놓을 수 없는 표시라서 뺐어요(${T(m.text) || m.kind})`); continue; }
    const u = word(i, T(m.at)); if (u == null) { notes.push(`나레이션 ${i + 1}장면: '${T(m.at)}' 낱말이 없어서 표시를 뺐어요(${T(m.text) || m.kind})`); continue; }
    marks.push({ scene: i + 1, kind: m.kind, on: T(m.on), text: T(m.text), sub: T(m.sub), u, v: word(i, T(m.sub_at)) ?? u + .5 });
  }
  // 이름표는 말하는 순서대로 첫째(n: 0)와 둘째(n: 1)
  for (const m of marks.filter((x) => x.kind === 'name').sort((a, b) => a.u - b.u)) { m.n = names[m.scene] = (names[m.scene] ?? -1) + 1; if (m.n > 1) notes.push(`나레이션 ${m.scene}장면: 이름표는 둘까지만 놓아요(${m.text})`); }
  return { marks: marks.filter((m) => !(m.n > 1)), notes };
}

// 표시가 나올 때 내는 작은 소리 [때, 소리]. 붉은 것(아픈 곳)과 푸른 것(원인)은 다른 핑, 선은 바람, 밑줄은 딸깍. 0.25초 안에 겹치면 앞의 것만 낸다
function sounds(marks) {
  const of = (m) => ({ tag: /^(ache|hot)$/.test(m.on) ? 'ping_a' : 'ping_b', name: m.n ? 'ping_a' : 'ping_b', flow: 'whoosh', lift: 'whoosh', mark: 'click' })[m.kind], rank = { whoosh: 0, ping_a: 1, ping_b: 1, click: 2 }, out = [];
  for (const [u, k] of marks.filter(of).map((m) => [m.u, of(m)]).sort((a, b) => a[0] - b[0] || rank[a[1]] - rank[b[1]])) if (!out.length || u - out.at(-1)[0] >= .25) out.push([u, k]);
  return out;
}

// ── 여기부터는 소리. 목소리를 받아 오고(renderer/tts.py), 늘어난 길이의 배경음과 효과음을 만들고(renderer/sound.py), 한데 섞는다(ffmpeg)
const VOICE = 'ko-KR-HyunsuMultilingualNeural', RATE = '+8%';
const run = (cmd, args) => new Promise((ok, fail) => { const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = ''; p.stdout.on('data', (x) => { out += x; }); p.stderr.on('data', (x) => { err += x; }); p.on('error', fail); p.on('close', (c) => (c ? fail(new Error(`${cmd} ${c}: ${err.trim().split('\n').at(-1).slice(0, 200)}`)) : ok({ out, err }))); });
const py = (file, args) => run(process.platform === 'win32' ? 'python' : 'python3', [path.join(__dirname, '..', file), ...args]), ff = (args) => run('ffmpeg', ['-y', '-v', 'error', ...args]);
// 소리의 크기(LUFS): 사람 귀에 들리는 크기를 재는 방송 기준
const loud = async (f) => Number((await run('ffmpeg', ['-v', 'info', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'])).err.match(/ I:\s+-?[\d.]+ LUFS/g).at(-1).match(/-?[\d.]+/)[0]);

// AI 목소리로 읽는다. 장면마다 { file 소리 파일, words 낱말의 때 }, 말이 없는 장면은 null
async function speak(dir, list, { voice, rate }) {
  const f = path.join(dir, 'lines.json'); fs.writeFileSync(f, JSON.stringify(list)); await py('tts.py', ['--lines', f, '--out-dir', dir, `--voice=${voice}`, `--rate=${rate}`]); // -5%처럼 -로 시작하는 값은 =로 붙여야 값으로 읽힌다
  return list.map((l, i) => (l ? { file: path.join(dir, `${i + 1}.mp3`), words: JSON.parse(fs.readFileSync(path.join(dir, `${i + 1}.json`), 'utf8')) } : null));
}

// 섞기: 목소리는 -16 LUFS에 맞추고, 배경음은 목소리가 나올 때 비켜서고, 효과음은 튀지 않게 누른다. 다 합친 것은 -14 LUFS(인스타와 유튜브가 맞추는 크기)이고 가장 큰 순간도 -1.5dB를 넘지 않는다
async function mix(out, dir, { voices, bgm, sfx, total }) {
  const raw = path.join(dir, 'voice.wav'), all = path.join(dir, 'all.wav');
  await ff([...voices.flatMap((v) => ['-i', v.file]), '-filter_complex', `${voices.map((v, i) => `[${i}]adelay=${Math.round(v.at * 1000)}:all=1[v${i}]`).join(';')};${voices.map((v, i) => `[v${i}]`).join('')}amix=inputs=${voices.length}:normalize=0,apad=whole_dur=${total},highpass=f=85,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=1,aformat=channel_layouts=stereo`, '-t', String(total), '-ar', '48000', raw]);
  const v = -16 - await loud(raw);
  await ff(['-i', raw, '-i', bgm, '-i', sfx, '-filter_complex', `[0]volume=${v.toFixed(2)}dB,asplit=2[v][key];[1]volume=-7dB[b0];[b0][key]sidechaincompress=threshold=0.05:ratio=2.5:attack=25:release=450[b];[2]volume=11dB,alimiter=limit=0.2:attack=2:release=40:level=0[s];[v][b][s]amix=inputs=3:normalize=0[m]`, '-map', '[m]', '-t', String(total), all]);
  const g = -14 - await loud(all);
  await ff(['-i', all, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.84:attack=3:release=60:level=0,afade=t=out:st=${(total - .5).toFixed(3)}:d=0.5`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]);
}

// 나레이션 준비: 목소리 → 시간표 → 표시 → 다 섞은 소리(wav). 나레이션이 없는 글이면 null이다
// 어디서든 막히면 { notes }만 돌려준다. 그러면 그리는 쪽(reel.js)은 나레이션 없는 릴스로 그리고 까닭을 결과 목록에 남긴다
async function ready(d, dir, wav, { speak: say = speak, bgm = true } = {}) {
  const list = lines(d); if (!list) return null;
  try {
    fs.mkdirSync(dir, { recursive: true });
    const n = d.narration, opt = { voice: /^[\w-]+$/.test(T(n.voice)) ? T(n.voice) : VOICE, rate: /^[+-]\d{1,2}%$/.test(T(n.rate)) ? T(n.rate) : RATE };
    const said = await say(dir, list, opt), p = plan(said), c = cues(p, said, n.marks), voices = said.map((v, i) => p.voice[i] && { file: v.file, at: p.voice[i].at }).filter(Boolean);
    if (!voices.length) throw new Error('받은 목소리가 없어요');
    const f = path.join(dir, 'plan.json'), music = path.join(dir, 'bgm.wav'), sfx = path.join(dir, 'sfx.wav'); fs.writeFileSync(f, JSON.stringify({ duration: p.total, sfx: p.sfx, cues: sounds(c.marks) }));
    const mood = (await py('sound.py', ['--out', music, '--sfx', sfx, '--plan', f, '--pillar', T(d.pillar), ...(bgm ? [] : ['--no-bgm'])])).out.trim();
    await mix(wav, dir, { voices, bgm: music, sfx, total: p.total });
    return { narr: { total: p.total, at: p.at, map: p.map, marks: c.marks }, mood, notes: c.notes };
  } catch (e) { return { notes: [`나레이션: 소리를 못 만들어서 나레이션 없이 그렸어요(${String(e.message).slice(0, 160)})`] }; }
}
module.exports = { plan, time, back, cues, sounds, lines, ready, speak };
