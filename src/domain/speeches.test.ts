import { expect, it } from 'vitest';

import { Speech } from './speech';
import { Speeches, SpeechNotFoundError } from './speeches';

it('대사를 말한 순서대로 꺼낸다', () => {
  // given
  const first = Speech.of('도하', '방금 표정 봤어?');
  const second = Speech.of('서윤', '나는 믿어.');

  // when
  const speeches = Speeches.from([first, second]);

  // then
  expect(speeches.get(0)).toBe(first);
  expect(speeches.get(1)).toBe(second);
});

it('없는 순서의 대사는 꺼낼 수 없다', () => {
  // given
  const speeches = Speeches.from([Speech.of('도하', '방금 표정 봤어?')]);

  // when
  const getMissing = () => speeches.get(1);

  // then
  expect(getMissing).toThrow(SpeechNotFoundError);
});

it('넘겨준 배열이 나중에 바뀌어도 대사 모음은 그대로다', () => {
  // given
  const original = [Speech.of('도하', '방금 표정 봤어?')];
  const speeches = Speeches.from(original);

  // when
  original.push(Speech.of('서윤', '나는 믿어.'));

  // then
  expect(speeches.count()).toBe(1);
});

it('대사가 하나도 없으면 비어 있다', () => {
  // given
  const speeches = Speeches.from([]);

  // when
  const isEmpty = speeches.isEmpty();

  // then
  expect(isEmpty).toBe(true);
});

it('대사가 하나라도 있으면 비어 있지 않다', () => {
  // given
  const speeches = Speeches.from([Speech.of('도하', '방금 표정 봤어?')]);

  // when
  const isEmpty = speeches.isEmpty();

  // then
  expect(isEmpty).toBe(false);
});

it('같은 인물이 여러 번 말해도 말한 인물은 한 번만 센다', () => {
  // given
  const speeches = Speeches.from([
    Speech.of('도하', '방금 표정 봤어?'),
    Speech.of('서윤', '나는 믿어.'),
    Speech.of('도하', '거봐.'),
  ]);

  // when
  const speakers = speeches.getSpeakers();

  // then
  expect(speakers).toEqual(['도하', '서윤']);
});
