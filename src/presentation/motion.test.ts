import { expect, it } from 'vitest';

import { getClarity, getLineDuration } from './motion';

it('한 줄을 듣는 시간은 글자 하나에 40ms씩 늘어난다', () => {
  // given
  const words = '가'.repeat(30);

  // when
  const duration = getLineDuration(words);

  // then
  expect(duration).toBe(1200);
});

it('아무리 짧은 줄도 700ms, 아무리 긴 줄도 2200ms 동안 듣는다', () => {
  // given
  const shortWords = '론.';
  const longWords = '가'.repeat(200);

  // when
  const durations = [getLineDuration(shortWords), getLineDuration(longWords)];

  // then
  expect(durations).toEqual([700, 2200]);
});

it('앞의 60%에서 다 또렷해지고 나머지 시간에는 그대로 있는다', () => {
  // given
  const progresses = [0, 0.3, 0.6, 0.9];

  // when
  const clarities = progresses.map(getClarity);

  // then
  expect(clarities).toEqual([0, 0.5, 1, 1]);
});
