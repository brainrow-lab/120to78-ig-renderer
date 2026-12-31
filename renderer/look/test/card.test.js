const test = require('node:test'), assert = require('node:assert/strict');
const { NECK, BACK, DIET, STAGES, post } = require('./post.js'), { card } = require('../card.js');
const page = (d, n) => card(d).html.split(`<section id="p${n}"`)[1].split('</section>')[0];
const width = (h) => [...h.matchAll(/class="bar"[^>]*width:(\d+)px/g)].map((m) => +m[1]);

// 2026-12-25: 멈춰 있던 2장·6장·7장도 움직이게 했다
test('일곱 장이 모두 움직인다', () => {
  for (const d of [NECK, BACK, DIET]) assert.deepEqual(card(d).pages.map((p) => p.moves), Array(7).fill(true));
});

test('표지 움직임을 끄거나 마지막 장을 빼면 그대로 따른다', () => {
  assert.equal(card(post(NECK, { slide1_motion: false })).pages[0].moves, false);
  assert.deepEqual(card(post(NECK, { slide1_motion: 'FALSE' })).pages.map((p) => p.moves), [false, true, true, true, true, true, true]);
  assert.equal(card(post(NECK, { include_back_cover: false })).pages.length, 6);
});

test('막대 길이는 글에 적힌 값을 따른다', () => {
  assert.deepEqual(width(page(NECK, 3)), [140, 280, 560]);
  const bars = NECK.slide3.bars.map((b, i) => ({ ...b, value: i + 1 }));
  assert.deepEqual(width(page(post(NECK, { slide3: { max_value: 3, bars } }), 3)), [187, 373, 560]);
  assert.deepEqual(width(page(post(NECK, { slide3: { max_value: 1 } }), 3)), [140, 280, 560]);
});

test('낱말이 있으면 낱말만, 없으면 글에 적힌 숫자와 단위를 적는다', () => {
  assert.match(page(NECK, 3), />편해요</); assert.doesNotMatch(page(NECK, 3), />4</);
  const bars = [['평지 걷기', 1.5], ['경사 걷기', 2.2], ['달리기', 4.5]].map(([label, value]) => ({ label, value }));
  const h = page(post(NECK, { slide3: { bars, max_value: 4.5, unit: '×', decimals: 1 } }), 3);
  assert.match(h, />1\.5×</); assert.match(h, />4\.5×</);
});

test('글이 빠짐없이 들어간다', () => {
  for (const d of [NECK, BACK, DIET]) {
    const h = card(d).html, t = h.replace(/<br>/g, ' ');
    for (const s of [d.slide1.headline_line1, d.slide1.headline_line2, d.slide1.subcopy_line1, d.slide2.headline_line2, d.slide2.body_line1, d.slide3.headline_line1, d.slide4.row_core.left_title, d.slide4.row_goal.right_title, d.slide4.stop_rule, d.slide5.principle_line2, d.slide5.footer_note, d.slide6.question_line1, d.slide6.opt1_title, d.slide6.opt2_title, '댓글에 1 또는 2만 남겨주세요.', '@120to78_fit']) assert.ok(t.includes(s), `${d.body_part}: ${s}`);
  }
});

// 2026-12-31: '120→98kg / 98→78kg'처럼 구간을 견주는 카드에서, 왼쪽의 좋은 습관('식후 15분 걷기')에 줄이 그어져 하지 말라는 말이 됐다
test('구간 두 개를 견주는 글은 줄을 긋지 않고 나란히 보여 준다', () => {
  for (const d of [STAGES, post(NECK, { slide4: STAGES.slide4 }), post(BACK, { slide4: { ...STAGES.slide4, left_stage: '허벅지 뻐근함', right_stage: '무릎 관절 통증' } })]) {
    const h = page(d, 4), s = d.slide4, at = [s.left_stage, s.right_stage, ...['row_stop', 'row_core', 'row_goal'].flatMap((k) => [s[k].left_title, s[k].right_title])].map((x) => h.indexOf('>' + x + '<'));
    assert.ok(at.every((x) => x > 0), JSON.stringify(at)); assert.ok(h.includes(s.stop_rule));
    assert.doesNotMatch(h, /class="old"|class="swap/);
  }
});
test("왼쪽이 '하지 말 것'이면 옛 습관에 줄을 긋는다", () => {
  for (const [left_stage, right_stage] of [[undefined, undefined], ['', ''], ['AVOID', 'SHIFT'], ['AVOID', 'INCLINE'], ['지금', '이렇게'], ['피할 동작', '안전한 동작'], ['120→98kg', '']]) {
    const h = page(post(DIET, { slide4: { left_stage, right_stage } }), 4), name = left_stage + ' → ' + right_stage;
    assert.equal(h.split('class="old"').length - 1, 3, name); assert.ok(h.includes('옛 습관 둘<i>'), name); assert.ok(h.includes('>새 습관 둘<'), name); assert.doesNotMatch(h, /AVOID|SHIFT|INCLINE/, name);
  }
});
// '러닝 금지'에 줄을 그으면 뛰라는 말이 된다
test("줄을 긋는 습관에 적힌 '금지'는 뺀다", () => {
  const h = page(post(DIET, { slide4: { left_stage: 'AVOID', right_stage: 'SHIFT', row_stop: { left_title: '러닝·점핑 금지', right_title: '평지 걷기' }, row_core: { left_title: '금지된 음식 참기', right_title: '채소 먼저' } } }), 4);
  assert.ok(h.includes('>러닝·점핑<i>')); assert.ok(h.includes('>금지된 음식 참기<i>'));
});

// 2026-12-25: 새해 목표를 말하는 카드의 마지막 장에도 '운동 전 꺼내 보려면 저장'이 나왔다
test('마지막 장의 저장하라는 말은 글이 적은 말을 쓴다', () => {
  const last = (save_note) => page(post(DIET, { slide6: { save_note } }), 7), usual = />운동 전 꺼내 보려면 저장</;
  assert.match(last('새해 목표 적기 전에 꺼내 보세요.'), />저장해 두고 새해 목표 적기 전에 꺼내 보세요\.</);
  assert.match(last('내일 아침 체중 보기 전 저장해 두세요.'), />내일 아침 체중 보기 전 저장해 두세요\.</);
  // 비었거나 한 줄에 안 들어가게 길면 늘 쓰던 말을 쓴다
  for (const x of ['', undefined, '아주 길어서 마지막 장 아래 한 줄에 다 들어가지 않을 것 같은 긴 말을 적어 두세요.']) assert.match(last(x), usual, String(x));
  assert.doesNotMatch(last('<b>먹기</b> 전에 보세요.'), /<b>먹기/);
});

test('빈 칸이 있어도 undefined 같은 말이 새지 않는다', () => {
  const thin = { job_id: 'x', body_part: '목·어깨', slide1: { headline_line1: '목이 뻐근할 때,', headline_line2: '등부터' }, slide2: {}, slide3: { bars: [] }, slide4: {}, slide5: {}, slide6: {} };
  for (const d of [thin, { ...thin, body_part: '전신·대사' }]) assert.doesNotMatch(card(d).html.replace(/<script>[\s\S]*?<\/script>/g, ''), /undefined|NaN|\[object|null/);
});

test('글 속의 꺾쇠나 따옴표가 화면 코드를 깨지 않는다', () => {
  const h = card(post(NECK, { slide1: { headline_line1: '<b>목</b> & "등"' } })).html;
  assert.ok(h.includes('&lt;b&gt;목&lt;/b&gt; &amp; &quot;등&quot;')); assert.ok(!h.includes('<b>목</b>'));
});

test('그래프 설명은 앞 문장을 받는 말로 시작하지 않는 쪽을 쓴다', () => {
  assert.match(page(NECK, 3), /둘째 설명이에요/);
  assert.match(page(post(NECK, { slide3: { body_line2: '이걸 다른 말로 불러요.' } }), 3), /첫째 설명이에요/);
});

test('원인이 없는 글에는 선도 푸른 불도 없다', () => {
  assert.match(page(NECK, 1), /class="line"/); assert.match(page(NECK, 1), /tint cause/);
  const only = post(NECK, { slide1: { headline_line2: '베개부터 보세요.', subcopy_line1: '높은 베개는 목을 꺾어요.' }, slide3: { headline_line1: '베개가 높으면' }, slide5: { principle_line2: '쉬어야 해요.', footer_note: '낮은 베개가 편해요.' } });
  assert.doesNotMatch(page(only, 1), /class="line"/); assert.doesNotMatch(page(only, 1), /tint cause/); assert.doesNotMatch(page(only, 5), /tint cause/);
});

test('그림과 글꼴은 저장소 안의 파일만 쓴다', () => {
  for (const d of [NECK, BACK, DIET]) assert.doesNotMatch(card(d).html, /https?:\/\/(?!www\.w3\.org)/);
});

test('색은 색 목록에 있는 것만 쓴다', () => {
  const ok = new Set([...Object.values(require('../tokens.js')), '#000', '#fff'].map((x) => x.toLowerCase()));
  for (const d of [NECK, BACK, DIET]) for (const [c] of card(d).html.replace(/<script>[\s\S]*?<\/script>/g, '').matchAll(/#[0-9a-f]{3,8}\b/gi)) assert.ok(ok.has(c.toLowerCase()) || ok.has(c.slice(0, 7).toLowerCase()), c);
});
