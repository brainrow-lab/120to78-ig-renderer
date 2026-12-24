// 진짜 브라우저로 그려 글자 자리를 잰다. 브라우저가 없으면 건너뛴다(CHROME_EXECUTABLE_PATH에 크롬 경로)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const { NECK, BACK, DIET, post } = require('./post.js'), { card } = require('../card.js'), { reel } = require('../reel.js'), { open } = require('../render.js');
const skip = !process.env.CHROME_EXECUTABLE_PATH && '크롬 경로가 없어요';
const long = (d) => post(d, {
  slide1: { headline_line1: '한쪽 목만 계속 뻣뻣하고 뻐근할 때,', headline_line2: '목만 주무르면 오히려 안 좋아져요.', subcopy_line1: '원인은 목이 아니라 오래 앉아 있느라 굳어버린 등 가운데에 있는 경우가 정말 많아요.' },
  slide2: { headline_line1: '목만 계속 세게 주무르는 건', headline_line2: '진짜 원인을 계속 놓치는 거예요.', key_point: '목은 피해자이고 원인은 하루 종일 움직이지 않아 굳어버린 등에 있어요.' },
  slide3: { headline_line1: '등이 굳어 움직임이 멈추면', headline_line2: '목 관절에 과부하가 몰려서 꽂혀요.' }, reel_b3_punch: '등이 굳어서 움직이지 못하면 결국 목이 그 몫까지 대신 꺾이게 돼요.',
  slide4: { row_stop: { left_title: '아픈 목만 매일 강하게 주무르고 억지로 꺾기' }, row_core: { right_title: '등 가운데 흉추 가동성을 천천히 열어주기', right_sub: '가슴을 천장 쪽으로 향해 열면서 등을 이완해요' }, row_goal: { right_title: '목 통증 완화와 가벼운 어깨' }, stop_rule: '팔 저림이나 손끝이 찌릿한 느낌이 하루 이상 이어진다면 운동을 멈추고 진료부터 받아보세요.' },
  dm_share_cta: '하루 종일 모니터 앞에서 목 뻐근해하는 옆자리 동료에게 보내주세요',
});
const three = { reel_b3_punch: '이걸 신장성 긴장이라고 부르는데, 늘어난 근육은 누를수록 더 피로해져요.' };

test('긴 글도 겹치거나 자리를 벗어나지 않는다', { skip }, async (t) => {
  const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-'));
  try {
    for (const [name, make, d, h] of [['릴스 목', reel, NECK, 1920], ['릴스 허리', reel, BACK, 1920], ['릴스 식단', reel, DIET, 1920], ['릴스 세 줄', reel, post(BACK, three), 1920], ['릴스 보내기', reel, post(NECK, { dm_share_cta: '한쪽 목 뻐근한 동료에게 보내주세요' }), 1920], ['릴스 보내기 2', reel, post(DIET, { dm_share_cta: '급하게 굶어서 빼려는 친구에게 보내주세요' }), 1920], ['릴스 긴 목', reel, long(NECK), 1920], ['릴스 긴 허리', reel, long(BACK), 1920], ['릴스 긴 식단', reel, long(DIET), 1920], ['카드 목', card, NECK, 1350], ['카드 허리', card, BACK, 1350], ['카드 식단', card, DIET, 1350], ['카드 긴 목', card, long(NECK), 1350]]) await t.test(name, async () => {
      const f = path.join(dir, 'a.html'); fs.writeFileSync(f, make(d).html); const o = await open(b, pathToFileURL(f).href, 1080, h); await o.p.close();
      assert.deepEqual(o.notes.filter((n) => /겹쳐요|붙어요|끝에 닿아요/.test(n)), []);
    });
  } finally { await b.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
