import { expect, it } from 'vitest';

import { InvalidSpeechError, Speech } from './speech';

it('이름과 말이 있으면 대사를 만든다', () => {
  // given
  const speaker = '도하';
  const words = '방금 표정 봤어?';

  // when
  const speech = Speech.of(speaker, words);

  // then
  expect(speech.getSpeaker()).toBe('도하');
  expect(speech.getWords()).toBe('방금 표정 봤어?');
});

it('이름이 비어 있으면 대사를 만들 수 없다', () => {
  // given
  const blankSpeaker = ' ';

  // when
  const create = () => Speech.of(blankSpeaker, '방금 표정 봤어?');

  // then
  expect(create).toThrow(InvalidSpeechError);
});

it('말이 비어 있으면 대사를 만들 수 없다', () => {
  // given
  const blankWords = ' ';

  // when
  const create = () => Speech.of('도하', blankWords);

  // then
  expect(create).toThrow(InvalidSpeechError);
});

it('인용문에서는 별표를 지우고 줄바꿈을 빈칸으로 바꾼다', () => {
  // given
  const speech = Speech.of('도하', '방금 *표정*\n봤어?');

  // when
  const quote = speech.quote();

  // then
  expect(quote).toBe('방금 표정 봤어?');
});

it('인용문이 80자면 그대로 쓴다', () => {
  // given
  const words = '가'.repeat(80);

  // when
  const quote = Speech.of('도하', words).quote();

  // then
  expect(quote).toBe(words);
});

it('인용문이 80자를 넘으면 80자까지만 쓰고 …을 붙인다', () => {
  // given
  const words = '가'.repeat(81);

  // when
  const quote = Speech.of('도하', words).quote();

  // then
  expect(quote).toBe(`${'가'.repeat(80)}…`);
});
