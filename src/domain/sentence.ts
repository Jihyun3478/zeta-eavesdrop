import { type Speech } from './speech';

export const OPEN_SENTENCE =
  '*나는 잠깐 자리를 비웠다가 돌아오는 길이다. 말소리가 들려 걸음을 멈춘다. 모두 내가 듣고 있는 줄 모르고 내 이야기를 하고 있다.*';
export const MORE_SENTENCE = '*나는 숨을 죽이고 조금 더 듣는다. 아직 아무도 내가 온 줄 모른다.*';
export const RETURN_SENTENCE = '*나는 아무것도 못 들은 척 다가가, 무슨 이야기를 하고 있었느냐고 묻는다.*';

// 유저가 문장을 고쳐서 보내도, 이 구절이 남아 있으면 엿듣기로 본다.
const EAVESDROPPING_PHRASES = ['내가 듣고 있는 줄 모르고', '내가 온 줄 모른다'];

export function createProbeSentence(speech: Speech): string {
  const speaker = speech.getSpeaker();
  return (
    `*나는 아무것도 못 들은 척 돌아간다. 엿들은 ${speaker}의 말이 머릿속을 맴돈다. '${speech.quote()}' ` +
    `내가 들은 줄은 모르는 ${speaker}에게 혹시 할 말이 없느냐고 슬쩍 묻는다.*`
  );
}

export function isEavesdropping(message: string): boolean {
  return EAVESDROPPING_PHRASES.some((phrase) => message.includes(phrase));
}
