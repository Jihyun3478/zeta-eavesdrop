import { expect, it } from 'vitest';

import { OPEN_SENTENCE } from './sentence';

it('엿듣기 문장은 처음부터 끝까지 별표로 감싼 지문 하나다', () => {
  // given
  const narration = /^\*[^*\n]+\*$/;

  // when
  const isNarration = narration.test(OPEN_SENTENCE);

  // then
  expect(isNarration).toBe(true);
});
