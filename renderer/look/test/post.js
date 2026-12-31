// 시험에 쓰는 보기 글. post({ ...바꿀 것 })
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] || {}, b[k]) : b[k]; return o; };
const bars = [{ label: '가볍게 하기', value: 1, word: '편해요' }, { label: '바르게 하기', value: 2, word: '괜찮아요' }, { label: '무리하게 하기', value: 4, word: '무리해요' }];
const NECK = {
  job_id: 'T-1', issue_number: '01', pillar: '관절·통증', body_part: '목·어깨', evidence_photo_url: '',
  slide1: { headline_line1: '목이 뻐근할 때,', headline_line2: '등부터 펴보세요.', subcopy_line1: '등이 굳으면 목이 대신 움직여요.' },
  slide2: { headline_line1: '책상 앞에 오래', headline_line2: '앉아 있었다면', body_line1: '등이 굳은 채 일하면 목이 버텨요.' },
  slide3: { headline_line1: '등이 굳으면', headline_line2: '목이 힘들어요', body_line1: '첫째 설명이에요.', body_line2: '둘째 설명이에요.', safe_zone_label: '개념 그림 · 잰 값 아님', max_value: 4, bars },
  slide4: { headline_line1: '목만 풀지 말고', headline_line2: '이렇게 바꿔보세요', row_stop: { left_title: '옛 습관 하나', right_title: '새 습관 하나' }, row_core: { left_title: '옛 습관 둘', right_title: '새 습관 둘' }, row_goal: { left_title: '옛 습관 셋', right_title: '새 습관 셋' }, stop_rule: '저리면 바로 멈추세요.' },
  slide5: { principle_line1: '목은 결과이고,', principle_line2: '원인은 등이에요.', footer_note: '등이 움직여야 목이 편해요.' },
  slide6: { question_line1: '거울 앞 어깨 높이,', question_line2: '양쪽이 비슷하신가요?', opt1_title: '한쪽이 더 높아요', opt1_sub: '자주 뻐근해요', opt2_title: '양쪽이 비슷해요', opt2_sub: '편안해요', reply_hint: '댓글에 1 또는 2만 남겨주세요. 답을 드릴게요.' },
};
const BACK = merge(NECK, { body_part: '허리·골반', slide1: { headline_line1: '허리가 뭉친다면', headline_line2: '앉는 자세부터', subcopy_line1: '골반이 말리면 허리가 버텨요.' }, slide3: { headline_line1: '허리가 늘어나면', headline_line2: '오래 버티지 못해요' }, slide5: { principle_line1: '허리는 결과이고,', principle_line2: '골반이 먼저예요.', footer_note: '골반이 서야 허리가 쉬어요.' }, slide6: { question_line1: '지금 의자에', question_line2: '어떻게 앉아 계세요?', opt1_title: '비스듬히 앉아요', opt2_title: '세워서 앉아요' } });
const DIET = merge(NECK, { pillar: '대사·식단', body_part: '전신·대사', slide1: { headline_line1: '체중계 숫자에', headline_line2: '흔들리지 마세요.', subcopy_line1: '수분에 따라 매일 달라져요.' }, slide2: { headline_line1: '아침에 물 한 잔', headline_line2: '먼저 드셨나요?' }, slide3: { headline_line1: '하루 변화는', headline_line2: '수분이에요' }, slide5: { principle_line1: '하루는 수분이고,', principle_line2: '한 주가 진짜예요.', footer_note: '길게 보면 편해요.' }, slide6: { question_line1: '평소에 무엇을', question_line2: '더 자주 보세요?', opt1_title: '체중계 숫자', opt2_title: '몸의 느낌' } });
// 구간 두 개를 나란히 견주는 글. 왼쪽이 '하지 말 것'이 아니라 첫 번째 구간이다
const STAGES = merge(DIET, { slide4: { headline_line1: '체중 구간별로', headline_line2: '이렇게 바꾸세요', left_stage: '120→98kg', right_stage: '98→78kg', row_stop: { left_title: '러닝·점핑 금지', right_title: '절식 굶기 금지' }, row_core: { left_title: '식후 15분 걷기', right_title: '주 3회 근력운동' }, row_goal: { left_title: '관절 부담 감소', right_title: '5년 유지 정착' } } });
// 본인 감량 이야기(slide3.chart: my_weight). 막대도, 멈출 습관도 없다
const STORY = {
  job_id: 'T-2', render_mode: 'reel', pillar: '대사·식단', body_part: '전신·대사', evidence_photo_url: '', dm_share_cta: '급하게 굶어서 빼려는 친구에게 보내주세요', reel_b3_punch: '식단과 식후 걷기만 하면서 무릎을 먼저 지켰어요.',
  slide1: { headline_line1: '120kg에서 78kg,', headline_line2: '2년 걸려 뺀 이유예요.', subcopy_line1: '물리치료사인데 제 무릎부터 망가졌거든요.' },
  slide2: { photo_asset_id: 'real_scale_120to78', headline_line1: '굶고 뛰어 뺀 12kg,', headline_line2: '18kg으로 돌아왔어요.', key_point: '무릎이 아프고 폭식까지 터졌어요.' },
  slide3: { chart: 'my_weight', headline_line1: '그래서 처음 6개월은', headline_line2: '운동을 안 했어요.', safe_zone_label: '제 기록이에요. 사람마다 달라요.' },
  slide4: { headline_line1: '98kg부터는', headline_line2: '근력을 붙였어요.', row_core: { right_title: '주 3~4회 50분,', right_sub: '하루 8천~1만 보를 채웠어요.' }, row_goal: { right_title: '지금은 5년째 78~80kg이에요.' }, stop_rule: '다리 저림이나 관절 통증이 있다면 진료가 먼저예요.' },
};
// 나레이션 보기(목 글에 맞춘 것): 장면마다 한 줄과, 말하는 낱말에 맞춰 나오는 보충 표시
const TALK = {
  lines: ['목이 뻐근하다면 목만 주무르지 마세요. 원인이 등일 수 있어요.', '오래 앉아 있으면 등 가운데가 먼저 굳어요. 목은 그 몫까지 버텨요.', '등이 굳어서 안 움직이면 목이 대신 꺾여요. 그러면 목 한 곳에 무리가 몰려요.', '그래서 목만 풀지 말고 가슴을 열어서 등부터 풀어 주세요. 저리면 바로 멈추세요.', '목이 뻐근한 동료에게 이 영상을 보내 주세요.'],
  marks: [
    { scene: 1, at: '목만', kind: 'tag', on: 'ache', text: '아픈 곳' }, { scene: 1, at: '주무르지', kind: 'pulse', on: 'ache' }, { scene: 1, at: '원인이', kind: 'tag', on: 'cause', text: '원인은 여기' }, { scene: 1, at: '원인이', kind: 'pulse', on: 'cause' },
    { scene: 2, at: '등', kind: 'name', text: '등 가운데', sub: '먼저 굳어요', sub_at: '먼저' }, { scene: 2, at: '목은', kind: 'name', text: '목', sub: '그 몫까지 버텨요', sub_at: '버텨요' },
    { scene: 3, at: '굳어서', kind: 'tag', on: 'stiff', text: '굳은 등' }, { scene: 3, at: '목이', kind: 'flow' }, { scene: 3, at: '목', kind: 'pulse', on: 'hot' }, { scene: 3, at: '무리가', kind: 'tag', on: 'hot', text: '무리 집중' },
    { scene: 4, at: '가슴을', kind: 'lift' }, { scene: 4, at: '가슴을', kind: 'mark', text: '새 습관 둘' }, { scene: 4, at: '등부터', kind: 'pulse', on: 'spine' }, { scene: 4, at: '저리면', kind: 'mark', text: '저리면 바로 멈추세요.' },
    { scene: 5, at: '보내', kind: 'pulse', on: 'plane' },
  ],
};
// 목소리 대신 낱말이 나오는 때만 지어낸다(낱말마다 sec초). 시험은 인터넷으로 목소리를 받아 오지 않는다
const said = (lines, sec = .4) => lines.map((l) => (l ? { words: l.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean).map((w, i) => ({ w, t: .05 + i * sec, d: sec * .9 })) } : null));
const post = (base, change = {}) => merge(base, change);
module.exports = { NECK, BACK, DIET, STAGES, STORY, TALK, said, post };
