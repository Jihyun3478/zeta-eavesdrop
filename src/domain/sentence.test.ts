import { describe, expect, it } from 'vitest';

import {
  createOpenSentence,
  createProbeSentence,
  isEavesdropping,
  type Mood,
  MORE_SENTENCE,
  RETURN_SENTENCE,
} from './sentence';
import { Speech } from './speech';

const NARRATION = /^\*[^*\n]+\*$/;
const MOODS: Mood[] = ['FREE', 'WORRY', 'COMPLAINT', 'SECRET', 'AFFECTION'];

describe('입력창에 넣는 문장', () => {
  it('떠보기 문장에는 들은 말과 그 말을 한 사람이 들어간다', () => {
    // given
    const speech = Speech.of('도하', '방금 표정 봤어?');

    // when
    const sentence = createProbeSentence(speech);

    // then
    expect(sentence).toBe(
      "*나는 아무것도 못 들은 척 돌아간다. 엿들은 도하의 말이 머릿속을 맴돈다. '방금 표정 봤어?' 내가 들은 줄은 모르는 도하에게 혹시 할 말이 없느냐고 슬쩍 묻는다.*",
    );
  });

  it('모든 문장은 처음부터 끝까지 별표로 감싼 지문 하나다', () => {
    // given
    const probeSentence = createProbeSentence(Speech.of('도하', '방금 *표정*\n봤어?'));

    // when
    const sentences = [...MOODS.map(createOpenSentence), MORE_SENTENCE, RETURN_SENTENCE, probeSentence];

    // then
    sentences.forEach((sentence) => expect(sentence).toMatch(NARRATION));
  });
});

describe('보낸 글이 엿듣기인지 알아보기', () => {
  it('어떤 분위기를 골라도 엿듣기다', () => {
    // given
    const messages = MOODS.map(createOpenSentence);

    // when
    const results = messages.map(isEavesdropping);

    // then
    expect(results).toEqual([true, true, true, true, true]);
  });

  it('엿듣기 문장이나 더 듣는 문장이 담겨 있으면 엿듣기다', () => {
    // given
    const messages = [`외투를 두고 왔네. ${createOpenSentence('FREE')}`, MORE_SENTENCE];

    // when
    const results = messages.map(isEavesdropping);

    // then
    expect(results).toEqual([true, true]);
  });

  it('유저가 문장을 고쳤어도 핵심 구절이 남아 있으면 엿듣기다', () => {
    // given
    const message = '*복도 끝에서 걸음을 멈춘다. 다들 내가 듣고 있는 줄 모르고 떠든다.*';

    // when
    const isDetected = isEavesdropping(message);

    // then
    expect(isDetected).toBe(true);
  });

  it('돌아가는 문장이나 떠보기 문장은 엿듣기가 아니다', () => {
    // given
    const messages = [RETURN_SENTENCE, createProbeSentence(Speech.of('도하', '방금 표정 봤어?'))];

    // when
    const results = messages.map(isEavesdropping);

    // then
    expect(results).toEqual([false, false]);
  });

  it('엿듣기 문장을 지우고 보낸 글은 엿듣기가 아니다', () => {
    // given
    const message = '외투를 두고 왔네.';

    // when
    const isDetected = isEavesdropping(message);

    // then
    expect(isDetected).toBe(false);
  });
});
