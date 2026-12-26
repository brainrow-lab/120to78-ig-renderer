// 나레이션: 말 길이에 맞춰 장면을 늘리는 계산. 브라우저 없이 돈다
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), { plan, time, cues, sounds, lines, ready, speak } = require('../narrate.js'), { TALK, said } = require('./post.js');
// sec초 동안 말하는 한 줄. 낱말은 같은 간격으로 나온다
const say = (sec, words = ['하나', '둘']) => ({ words: words.map((w, i) => ({ w, t: sec * i / words.length, d: sec / words.length })) });
const near = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-6, `${m} ${a} ≠ ${b}`);
const SHORT = [1, 1, 1, 1, 1].map((s) => say(s)), LONG3 = [say(1), say(1), say(8), say(1), say(1)];

test('말이 장면보다 짧으면 길이는 18초 그대로이고, 시간도 그대로 흐른다', () => {
  const p = plan(SHORT); near(p.total, 18); [0, 2.92, 6.34, 10.94, 14.34, 18].forEach((t, i) => near(p.at[i], t, i + '장면'));
  for (const u of [0, 1.5, 2.92, 7.72, 12.22, 17.6, 18]) near(time(p.map, u), u);
});

test('말이 길면 그 장면만 말 길이만큼 늘어난다. 늘어난 길이는 화면 한 장(1/30초)에 맞춘다', () => {
  const p = plan(LONG3), len = p.at[3] - p.at[2]; near(len, 1.5 + 8 + .2, '셋째 장면'); near(p.at[1], 2.92); near(p.at[2], 6.34); near(p.total, 18 - 4.6 + len);
  near(len * 30, Math.round(len * 30));
});

test('늘어난 장면에서도 움직임이 있는 앞부분과 장면이 넘어가는 끝부분은 제 속도이고, 그 사이만 천천히 흐른다', () => {
  const p = plan(LONG3), [a, b] = [p.at[2], p.at[3]];
  for (const x of [0, .5, 1.38, 2.9]) near(time(p.map, a + x), 6.34 + x, '앞'); for (const y of [0, .05, .12]) near(time(p.map, b - y), 10.94 - y, '끝');
  const slow = time(p.map, a + 6) - time(p.map, a + 5); assert.ok(slow > 0 && slow < .5, String(slow));
  let last = -1; for (let i = 0; i <= Math.round(p.total * 30); i++) { const t = time(p.map, i / 30); assert.ok(t >= last, `${i}번째 장에서 시간이 거꾸로 가요`); last = t; }
  near(time(p.map, p.total), 18); near(time(p.map, -1), 0); near(time(p.map, p.total + 1), 18);
});

test('효과음은 제 움직임이 나오는 때로 옮겨 간다', () => {
  const p = plan(LONG3); assert.equal(p.sfx.length, 9); [1.88, 2.96, 4, 6.38, 7.72, 10.98, 12.22, 14.38, 15.62].forEach((t, i) => near(time(p.map, p.sfx[i]), t, i + '번째'));
  near(p.sfx[4], p.at[2] + 1.38, '쿵'); near(p.sfx[5], p.at[3] + .04, '다음 장면의 바람 소리');
});

test('말은 장면이 열리고 조금 뒤에 시작해서 다음 장면 전에 끝난다. 그래프 장면에서는 쿵 소리가 지난 뒤에 말한다', () => {
  for (const v of [SHORT, LONG3, [9, 9, 9, 9, 9].map((s) => say(s))]) { const p = plan(v); p.voice.forEach((x, i) => { assert.ok(x.at >= p.at[i] + .4, i + '장면: 너무 빨리 말해요'); near(x.len, v[i].words.at(-1).t + v[i].words.at(-1).d); assert.ok(x.at + x.len <= p.at[i + 1] - .15, i + '장면: 다음 장면까지 말해요'); }); assert.ok(p.voice[2].at > p.sfx[4] + .1); }
});

test('말이 없는 장면은 늘리지 않고 비워 둔다', () => {
  const p = plan([say(6), null, { words: [] }, say(1), say(1)]); assert.equal(p.voice[1], null); assert.equal(p.voice[2], null); near(p.at[2] - p.at[1], 3.42); near(p.at[3] - p.at[2], 4.6); assert.ok(p.at[1] > 2.92);
});

test('표시는 그 낱말을 말하기 0.1초 전에 나온다', () => {
  const v = said(TALK.lines), p = plan(v), { marks, notes } = cues(p, v, TALK.marks); assert.deepEqual(notes, []); assert.equal(marks.length, TALK.marks.length);
  near(marks[0].u, p.voice[0].at + v[0].words[2].t - .1, '목만'); assert.equal(marks[0].scene, 1); assert.equal(marks[0].text, '아픈 곳'); assert.equal(marks[0].on, 'ache');
  for (const m of marks) assert.ok(m.u >= p.at[m.scene - 1] && m.u < p.at[m.scene], `${m.scene}장면의 표시가 제 장면 밖에 있어요`);
});

test('똑같은 낱말을 먼저 찾고, 없으면 그 말로 시작하는 낱말을 찾는다', () => {
  const v = said(TALK.lines), p = plan(v), at = (w) => cues(p, v, [{ scene: 3, at: w, kind: 'flow' }]).marks[0].u - p.voice[2].at + .1, t = (w) => v[2].words.find((x) => x.w === w).t;
  near(at('목'), t('목')); near(at('목이'), t('목이')); near(at('꺾'), t('꺾여요'));
});

test('이름표의 둘째 줄은 제 낱말에 맞춰 나오고, 낱말이 없으면 이름 0.5초 뒤에 나온다', () => {
  const v = said(TALK.lines), p = plan(v), [a] = cues(p, v, [TALK.marks[4]]).marks, [b] = cues(p, v, [{ ...TALK.marks[4], sub_at: '' }]).marks;
  near(a.v, p.voice[1].at + v[1].words.find((x) => x.w === '먼저').t - .1); near(b.v, b.u + .5); assert.equal(a.sub, '먼저 굳어요');
});

test('나레이션에 없는 낱말이나 못 알아볼 표시는 빼고 까닭을 적는다', () => {
  const v = said(TALK.lines), p = plan(v), bad = [{ scene: 1, at: '허리', kind: 'tag', on: 'ache', text: '아픈 곳' }, { scene: 2, at: '등', kind: 'spin' }, { scene: 9, at: '등', kind: 'flow' }, { scene: 1, at: '목만', kind: 'tag', on: 'ache' }, null, '글'];
  const r = cues(p, v, [...bad, TALK.marks[0]]); assert.equal(r.marks.length, 1); assert.equal(r.notes.length, bad.length); assert.match(r.notes[0], /1장면.*허리/); for (const n of r.notes) assert.match(n, /^나레이션/);
  assert.deepEqual(cues(p, v, undefined), { marks: [], notes: [] }); assert.deepEqual(cues(p, v, { a: 1 }).marks, []);
});

test('표시에 맞는 작은 소리를 고른다: 붉은 표시와 푸른 표시는 다른 핑, 선은 바람, 밑줄은 딸깍. 고리만 번질 때는 소리가 없다', () => {
  const v = said(TALK.lines), p = plan(v), { marks } = cues(p, v, TALK.marks), s = sounds(marks), of = (i) => (s.find((x) => Math.abs(x[0] - marks[i].u) < 1e-6) || [])[1];
  assert.equal(of(0), 'ping_a'); assert.equal(of(2), 'ping_b'); assert.equal(of(4), 'ping_b'); assert.equal(of(5), 'ping_a'); assert.equal(of(6), 'ping_b'); assert.equal(of(7), 'whoosh'); assert.equal(of(9), 'ping_a'); assert.equal(of(13), 'click'); assert.equal(of(1), undefined); assert.equal(of(14), undefined);
  // 같은 낱말에 붙은 화살표와 밑줄은 바람 소리 하나만 낸다
  assert.deepEqual(s.filter((x) => Math.abs(x[0] - marks[10].u) < .25).map((x) => x[1]), ['whoosh']);
});

test('나레이션은 다섯 줄까지만 읽고, 다 비어 있으면 없는 것으로 친다', () => {
  assert.equal(lines({}), null); assert.equal(lines({ narration: { lines: ['', ' '] } }), null); assert.equal(lines({ narration: { lines: '글' } }), null); assert.equal(lines({ narration: null }), null);
  assert.equal(lines({ narration: 'x' }), null); assert.equal(lines({ narration: [] }), null); assert.equal(lines({ narration: { lines: ['', ' ', '', '', ''] } }), null);
  assert.deepEqual(lines({ narration: { lines: [' 하나 ', '', '셋', null, 5, '여섯'] } }), ['하나', '', '셋', '', '5']); assert.deepEqual(lines({ narration: { lines: ['하나'] } }), ['하나', '', '', '', '']);
});

test('한 장면의 이름표는 둘까지다. 말하는 순서대로 첫째와 둘째가 되고, 셋째부터는 빼고 적는다', () => {
  const v = said(TALK.lines), p = plan(v), three = [{ scene: 2, at: '목은', kind: 'name', text: '목' }, { scene: 2, at: '등', kind: 'name', text: '등' }, { scene: 2, at: '버텨요', kind: 'name', text: '셋째' }], r = cues(p, v, three);
  assert.deepEqual(r.marks.map((m) => [m.text, m.n]), [['목', 1], ['등', 0]]); assert.equal(r.notes.length, 1); assert.match(r.notes[0], /셋째/);
});

test('이름표는 둘째 장면, 오르는 선은 셋째 장면, 화살표는 넷째 장면에만 놓는다. 다른 장면에 적힌 것은 빼고 적는다', () => {
  const v = said(TALK.lines), p = plan(v), r = cues(p, v, [{ scene: 1, at: '목만', kind: 'name', text: '목' }, { scene: 2, at: '등', kind: 'flow' }, { scene: 3, at: '목', kind: 'lift' }, { scene: 2, at: '등', kind: 'name', text: '등' }, { scene: 3, at: '목', kind: 'flow' }, { scene: 4, at: '가슴을', kind: 'lift' }]);
  assert.deepEqual(r.marks.map((m) => m.kind + m.scene), ['name2', 'flow3', 'lift4']); assert.equal(r.notes.length, 3); for (const n of r.notes) assert.match(n, /^나레이션 \d장면: 이 장면에는/);
});

// 아래는 소리까지 만들어 본다(ffmpeg와 파이썬이 있어야 한다). 목소리는 인터넷으로 받지 않고 삐 소리로 대신한다
const PY = process.platform === 'win32' ? 'python' : 'python3', noSound = (spawnSync('ffmpeg', ['-version']).status !== 0 || spawnSync(PY, ['--version']).status !== 0) && 'ffmpeg나 파이썬이 없어요';
const beep = (sec, seen = {}) => async (dir, list, opt) => { Object.assign(seen, opt, { list }); return list.map((l, i) => { if (!l) return null; const { words } = said([l], sec)[0], file = path.join(dir, `${i + 1}.wav`), r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `sine=frequency=${200 + i * 40}:sample_rate=24000:duration=${words.at(-1).t + words.at(-1).d}`, file]); assert.equal(r.status, 0, String(r.stderr)); return { file, words }; }); };
const hear = (f, filter, find) => Number(spawnSync('ffmpeg', ['-v', 'info', '-nostats', '-i', f, '-af', filter, '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(find).at(-1).match(/-?[\d.]+(?= (LUFS|dB))/)[0]);
const long = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const tmp = async (f) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'narr-')); try { await f(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); } };

test('나레이션이 있으면 목소리·배경음·효과음을 섞은 소리를 영상 길이만큼 만들고, 화면에 실을 시간표와 표시를 돌려준다', { skip: noSound }, () => tmp(async (dir) => {
  const d = { pillar: '관절·통증', narration: { lines: TALK.lines, marks: [...TALK.marks, { scene: 1, at: '허리', kind: 'pulse', on: 'ache' }] } }, wav = path.join(dir, 'mix.wav'), seen = {};
  const r = await ready(d, path.join(dir, 'voice'), wav, { speak: beep(.5, seen) }), p = plan(said(TALK.lines, .5));
  assert.equal(r.narr.total, p.total); assert.deepEqual(r.narr.map, p.map); assert.deepEqual(r.narr.at, p.at); assert.equal(r.narr.marks.length, TALK.marks.length); assert.equal(r.mood, 'clinical_calm'); assert.equal(r.notes.length, 1); assert.match(r.notes[0], /허리/);
  assert.ok(Math.abs(long(wav) - p.total) < .05, `소리 길이 ${long(wav)} ≠ ${p.total}`); assert.deepEqual(seen.list, TALK.lines);
  // 크기: 다 섞은 소리는 -14 LUFS 언저리이고, 가장 큰 순간도 -1dB를 넘지 않는다
  const lufs = hear(wav, 'ebur128', / I:\s+-?[\d.]+ LUFS/g), peak = hear(wav, 'volumedetect', /max_volume: -?[\d.]+ dB/g); assert.ok(Math.abs(lufs + 14) < 1.5, `크기 ${lufs} LUFS`); assert.ok(peak <= -1, `가장 큰 순간 ${peak}dB`);
}));

test('한 줄만 있어도 그 줄만 말하고 나머지 장면은 그대로 둔다', { skip: noSound }, () => tmp(async (dir) => {
  const only = ['', '', TALK.lines[2], '', ''], wav = path.join(dir, 'mix.wav'), r = await ready({ pillar: '식단', include_bgm: false, narration: { lines: only } }, path.join(dir, 'voice'), wav, { speak: beep(.5), bgm: false }), p = plan(said(only, .5));
  assert.equal(r.narr.total, p.total); assert.ok(p.total > 18); assert.equal(p.at[2], 6.34); assert.deepEqual(r.narr.marks, []); assert.deepEqual(r.notes, []); assert.ok(Math.abs(long(wav) - p.total) < .05);
}));

test('목소리를 못 받으면 소리를 만들지 않고 까닭만 돌려준다(나레이션 없이 그리라는 뜻)', () => tmp(async (dir) => {
  const wav = path.join(dir, 'mix.wav'), r = await ready({ pillar: '식단', narration: { lines: TALK.lines } }, path.join(dir, 'voice'), wav, { speak: async () => { throw new Error('연결이 끊겼어요'); } });
  assert.equal(r.narr, undefined); assert.equal(r.notes.length, 1); assert.match(r.notes[0], /^나레이션: .*나레이션 없이.*연결이 끊겼어요/); assert.ok(!fs.existsSync(wav));
  const none = await ready({ narration: { lines: TALK.lines } }, path.join(dir, 'v2'), wav, { speak: async (_, list) => list.map(() => null) }); assert.equal(none.narr, undefined); assert.match(none.notes[0], /^나레이션: /);
}));

test('나레이션이 없는 글은 목소리를 부르지 않는다', async () => { assert.equal(await ready({ pillar: '식단' }, 'x', 'y', { speak: () => { throw new Error('부르면 안 돼요'); } }), null); });

test('목소리 이름과 빠르기는 글에 적힌 것을 쓰고, 이상하게 적혀 있으면 정해 둔 것(남성 목소리, 조금 빠르게)을 쓴다', () => tmp(async (dir) => {
  const ask = async (n) => { const seen = {}; await ready({ narration: { lines: ['가'], ...n } }, dir, path.join(dir, 'a.wav'), { speak: async (_, __, o) => { Object.assign(seen, o); throw new Error('그만'); } }); return seen; };
  assert.deepEqual(await ask({}), { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '+8%' }); assert.deepEqual(await ask({ voice: 'ko-KR-SunHiNeural', rate: '-5%' }), { voice: 'ko-KR-SunHiNeural', rate: '-5%' }); assert.deepEqual(await ask({ voice: 'x --out /etc', rate: 'fast' }), { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '+8%' });
}));

test('장면이 바뀌는 때와 효과음이 나는 때는 화면 코드(page.js)·소리 코드(sound.py)에 적힌 것과 같다', () => {
  const p = plan([null, null, null, null, null]), page = fs.readFileSync(path.join(__dirname, '..', 'page.js'), 'utf8'), py = fs.readFileSync(path.join(__dirname, '..', '..', 'sound.py'), 'utf8');
  assert.deepEqual(JSON.parse(page.match(/const cuts = (\[[\d., ]+\])/)[1]), p.at.slice(1, 5)); assert.deepEqual(JSON.parse(py.match(/else (\[1\.88[\d., ]+\])/)[1]), p.sfx.map((x) => Math.round(x * 100) / 100));
});

test('느리게 읽으라는 빠르기(-5%)도 목소리 도구에 그대로 넘어간다', async () => {
  // 줄이 다 비어 있으면 tts.py는 인터넷에 나가지 않고 끝난다. 넘겨받은 값을 못 알아들으면 여기서 멈춘다
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'say-'));
  assert.deepEqual(await speak(dir, ['', '', '', '', ''], { voice: 'ko-KR-HyunsuMultilingualNeural', rate: '-5%' }), [null, null, null, null, null]);
});

// 작업 서버의 설치 줄(.github/workflows/render-carousel.yml)을 그대로 꺼내, 가짜 pip로 돌려 본다. 작업 서버처럼 bash -e로 돈다
const ROOT = path.join(__dirname, '../../..'), YML = fs.readFileSync(path.join(ROOT, '.github/workflows/render-carousel.yml'), 'utf8').replace(/\r\n/g, '\n'); // 윈도우에서 받으면 줄 끝이 CRLF다
const noBash = spawnSync('bash', ['-c', 'node -p process.platform'], { encoding: 'utf8' }).stdout?.trim() !== process.platform && 'bash에서 같은 node를 부를 수 없어요';
const install = (d, rc) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pip-')), slash = (p) => p.replace(/\\/g, '/'), file = slash(path.join(dir, 'payload.json')), log = slash(path.join(dir, 'pip.log'));
  try { const block = YML.match(/^( *)if node -e "[^\n]*narrate\.js[^\n]*"; then\n(?:(?!\1fi\n)[^\n]*\n)*?[^\n]*edge-tts==[^\n]*\n(?:(?!\1fi\n)[^\n]*\n)*?\1fi\n/m);
    assert.ok(block, '설치 줄이 "나레이션 글일 때만"으로 감싸여 있지 않아요'); assert.ok(block[0].includes('/tmp/payload.json'));
    fs.writeFileSync(file, JSON.stringify(d));
    const r = spawnSync('bash', ['-eo', 'pipefail', '-c', `pip(){ echo "$*" >> '${log}'; return ${rc}; }\n${block[0].replaceAll('/tmp/payload.json', file)}echo reached`], { cwd: ROOT, encoding: 'utf8' });
    return { code: r.status, out: r.stdout, pip: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim() : '' };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); } };

test('목소리 도구는 나레이션이 적힌 글일 때만 깐다. 카드와 무음 릴스는 깔지 않고, 어느 쪽이었는지 기록에 남긴다', { skip: noBash }, () => {
  const narr = install({ narration: { lines: ['말'] } }, 0); assert.equal(narr.pip, 'install --quiet edge-tts==7.4.2'); assert.equal(narr.code, 0); assert.match(narr.out, /reached\n$/); assert.doesNotMatch(narr.out, /::warning::/); assert.match(narr.out, /^AI voice tool: installing/m);
  for (const d of [{}, { render_mode: 'reel', pillar: '식단' }, { narration: 'x' }, { narration: [] }, { narration: { lines: 'x' } }, { narration: { lines: ['', ' ', '', '', ''] } }]) { const r = install(d, 0); assert.equal(r.pip, '', JSON.stringify(d)); assert.equal(r.code, 0); assert.match(r.out, /reached\n$/); assert.match(r.out, /^AI voice tool: not needed/m, JSON.stringify(d)); }
});

test('목소리 도구를 못 깔아도 멈추지 않고 알림만 남긴다(그 릴스는 나레이션 없이 그려진다)', { skip: noBash }, () => {
  const r = install({ narration: { lines: ['말'] } }, 1); assert.equal(r.pip, 'install --quiet edge-tts==7.4.2'); assert.equal(r.code, 0); assert.match(r.out, /::warning::.*\n/); assert.match(r.out, /reached\n$/);
});
