// 진짜 브라우저로 그려 글자 자리를 잰다. 브라우저가 없으면 건너뛴다(CHROME_EXECUTABLE_PATH에 크롬 경로)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { NECK, BACK, DIET, STAGES, STORY, post } = require('./post.js'), { card } = require('../card.js'), { reel } = require('../reel.js'), { open } = require('../render.js');
const skip = !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요';
const long = (d) => post(d, {
  slide1: { headline_line1: '한쪽 목만 계속 뻣뻣하고 뻐근할 때,', headline_line2: '목만 주무르면 오히려 안 좋아져요.', subcopy_line1: '원인은 목이 아니라 오래 앉아 있느라 굳어버린 등 가운데에 있는 경우가 정말 많아요.' },
  slide2: { headline_line1: '목만 계속 세게 주무르는 건', headline_line2: '진짜 원인을 계속 놓치는 거예요.', key_point: '목은 피해자이고 원인은 하루 종일 움직이지 않아 굳어버린 등에 있어요.' },
  slide3: { headline_line1: '등이 굳어 움직임이 멈추면', headline_line2: '목 관절에 과부하가 몰려서 꽂혀요.' }, reel_b3_punch: '등이 굳어서 움직이지 못하면 결국 목이 그 몫까지 대신 꺾이게 돼요.',
  slide4: { row_stop: { left_title: '아픈 목만 매일 강하게 주무르고 억지로 꺾기' }, row_core: { right_title: '등 가운데 흉추 가동성을 천천히 열어주기', right_sub: '가슴을 천장 쪽으로 향해 열면서 등을 이완해요' }, row_goal: { right_title: '목 통증 완화와 가벼운 어깨' }, stop_rule: '팔 저림이나 손끝이 찌릿한 느낌이 하루 이상 이어진다면 운동을 멈추고 진료부터 받아보세요.' },
  dm_share_cta: '하루 종일 모니터 앞에서 목 뻐근해하는 옆자리 동료에게 보내주세요',
});
const story = post(STORY, {
  slide1: { headline_line2: '굶지 않고 2년 걸려 뺀 이유예요.', subcopy_line1: '물리치료사인데도 처음에는 굶고 매일 뛰다가 제 무릎부터 망가뜨리고 말았거든요.' }, slide2: { headline_line1: '굶고 매일 한 시간씩 뛰어 뺀 12kg,', headline_line2: '18kg이 되어 그대로 돌아왔어요.', key_point: '무릎이 아파서 걷기도 힘들었고, 참았던 폭식까지 한꺼번에 터졌어요.' },
  slide3: { headline_line1: '그래서 처음 여섯 달 동안에는', headline_line2: '일부러 운동을 하지 않았어요.' }, reel_b3_punch: '채소부터 먹는 식단과 식후 십 분 걷기만 하면서, 무거운 몸을 버티던 무릎을 먼저 지켰어요.',
  slide4: { headline_line1: '98kg까지 내려온 다음부터는', headline_line2: '근력운동을 조금씩 붙였어요.', row_core: { right_title: '일주일에 서너 번, 한 번에 50분씩만 하고', right_sub: '하루에 8천 보에서 1만 보를 꼬박꼬박 채웠어요.' }, row_goal: { right_title: '지금은 5년째 요요 없이 78~80kg을 그대로 지키고 있어요.' }, stop_rule: '다리가 저리거나 관절이 아픈 느낌이 하루 이상 이어진다면 운동을 멈추고 진료부터 받아보세요.' },
  dm_share_cta: '이번 연말에도 급하게 굶어서 빼려고 하는 친구에게 꼭 보내주세요',
});
const stages = post(STAGES, { slide4: { headline_line1: '통증이 있는 부위가 어디인지에 따라', headline_line2: '이렇게 다르게 대처해 보세요', left_stage: '허벅지 앞쪽 근육 뻐근함', right_stage: '무릎 관절 안쪽 통증', row_stop: { left_title: '하루 종일 누워서 완전히 쉬기 금지', right_title: '참고 운동을 계속 이어가기 금지' }, row_core: { left_title: '평지에서 15분 천천히 걷기', right_title: '아픈 동작은 바로 빼고 걷기' }, row_goal: { left_title: '이삼일 안에 뻐근함이 줄어요', right_title: '무릎 연골을 오래 지켜요' }, stop_rule: '무릎이 붓거나 다리로 찌릿하게 뻗치는 느낌이 하루 이상 이어진다면 운동을 멈추고 진료부터 받아보세요.' } });
const three = { reel_b3_punch: '이걸 신장성 긴장이라고 부르는데, 늘어난 근육은 누를수록 더 피로해져요.' };

test('긴 글도 겹치거나 자리를 벗어나지 않는다', { skip }, async (t) => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-'));
  try {
    for (const [name, make, d, h] of [['릴스 목', reel, NECK, 1920], ['릴스 허리', reel, BACK, 1920], ['릴스 식단', reel, DIET, 1920], ['릴스 세 줄', reel, post(BACK, three), 1920], ['릴스 보내기', reel, post(NECK, { dm_share_cta: '한쪽 목 뻐근한 동료에게 보내주세요' }), 1920], ['릴스 보내기 2', reel, post(DIET, { dm_share_cta: '급하게 굶어서 빼려는 친구에게 보내주세요' }), 1920], ['릴스 감량', reel, STORY, 1920], ['릴스 긴 감량', reel, story, 1920], ['릴스 긴 목', reel, long(NECK), 1920], ['릴스 긴 허리', reel, long(BACK), 1920], ['릴스 긴 식단', reel, long(DIET), 1920], ['카드 목', card, NECK, 1350], ['카드 허리', card, BACK, 1350], ['카드 식단', card, DIET, 1350], ['카드 긴 목', card, long(NECK), 1350], ['카드 구간', card, STAGES, 1350], ['카드 긴 구간', card, stages, 1350]]) await t.test(name, async () => {
      const f = path.join(dir, 'a.html'); fs.writeFileSync(f, make(d).html); const o = await open(b, pathToFileURL(f).href, 1080, h); await o.p.close();
      assert.deepEqual(o.notes.filter((n) => /겹쳐요|붙어요|끝에 닿아요/.test(n)), []);
    });
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
