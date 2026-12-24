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
const post = (base, change = {}) => merge(base, change);
module.exports = { NECK, BACK, DIET, post };
