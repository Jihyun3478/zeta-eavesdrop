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

it('아직 도착하지 않은 대사를 찾으면 undefined를 준다', () => {
  // given
  const speeches = Speeches.from([Speech.of('도하', '방금 표정 봤어?')]);

  // when
  const next = speeches.find(1);

  // then
  expect(next).toBeUndefined();
});

it('대사를 들은 순서대로 하나씩 바꿀 수 있다', () => {
  // given
  const speeches = Speeches.from([Speech.of('도하', '방금 표정 봤어?'), Speech.of('서윤', '나는 믿어.')]);

  // when
  const lines = speeches.map((speech, order) => `${order}. ${speech.getSpeaker()}`);

  // then
  expect(lines).toEqual(['0. 도하', '1. 서윤']);
});
