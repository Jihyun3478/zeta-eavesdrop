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
