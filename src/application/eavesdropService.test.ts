import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type SceneStatus } from '@/domain/eavesdropScene';
import { createOpenSentence, createProbeSentence, MORE_SENTENCE } from '@/domain/sentence';
import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import { EavesdropService } from './eavesdropService';
import { FakeChatInput } from './fakeChatInput';
import { FakeChatLog } from './fakeChatLog';

const SPEECHES = Speeches.from([Speech.of('도하', '방금 표정 봤어?'), Speech.of('서윤', '나는 믿어.')]);

let chatInput: FakeChatInput;
let chatLog: FakeChatLog;
let service: EavesdropService;
let status: SceneStatus;

beforeEach(() => {
  chatInput = new FakeChatInput();
  chatLog = new FakeChatLog();
  service = new EavesdropService(chatInput, chatLog);
  status = 'IDLE';
  service.onChanged((state) => {
    status = state.status;
  });
});

const OPEN_SENTENCE = createOpenSentence('FREE');

describe('문틈 버튼을 눌렀을 때', () => {
  it('입력창에 엿듣기 문장을 넣고 READY가 된다', () => {
    // when
    service.open();

    // then
    expect(chatInput.read()).toBe(OPEN_SENTENCE);
    expect(status).toBe('READY');
  });
});

describe('대사를 가릴 때', () => {
  it('엿듣기 문장을 보내면 답변이 오기 전부터 가린다', () => {
    // given
    service.open();

    // when
    chatLog.send(OPEN_SENTENCE);

    // then
    expect(chatLog.isVeiled()).toBe(true);
    expect(status).toBe('WAITING');
  });

  it('답변이 끝나도 가린 채로 둔다', () => {
    // given
    service.open();
    chatLog.send(OPEN_SENTENCE);

    // when
    chatLog.finishReply(SPEECHES);

    // then
    expect(chatLog.isVeiled()).toBe(true);
    expect(status).toBe('VEILED');
  });

  it('문틈을 켜지 않고 보낸 글의 답변은 가리지 않는다', () => {
    // when
    chatLog.send(OPEN_SENTENCE);
    chatLog.finishReply(SPEECHES);

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('IDLE');
  });

  it('다 본 답변을 다시 생성하면 새 답변도 가린다', () => {
    // given
    service.open();
    chatLog.send(OPEN_SENTENCE);
    chatLog.finishReply(SPEECHES);
    service.hearAll();

    // when
    chatLog.restartReply();

    // then
    expect(chatLog.isVeiled()).toBe(true);
    expect(status).toBe('WAITING');
  });

  it('다 본 뒤 더 듣는 문장을 보내면 새 답변도 가린다', () => {
    // given
    service.open();
    chatLog.send(OPEN_SENTENCE);
    chatLog.finishReply(SPEECHES);
    service.hearAll();

    // when
    chatLog.send(MORE_SENTENCE);

    // then
    expect(chatLog.isVeiled()).toBe(true);
    expect(status).toBe('WAITING');
  });
});

describe('가린 대사를 드러낼 때', () => {
  beforeEach(() => {
    service.open();
    chatLog.send(OPEN_SENTENCE);
  });

  it('한 번에 보기를 누르면 모두 드러낸다', () => {
    // given
    chatLog.finishReply(SPEECHES);

    // when
    service.hearAll();

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('HEARD');
  });

  it('답변을 기다리다가 닫으면 모두 드러내고, 답변이 와도 다시 가리지 않는다', () => {
    // when
    service.close();
    chatLog.finishReply(SPEECHES);

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('IDLE');
  });

  it('가려진 채로 다른 글을 보내면 모두 드러낸다', () => {
    // given
    chatLog.finishReply(SPEECHES);

    // when
    chatLog.send('외투를 찾았어.');

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('IDLE');
  });

  it('답변에 대사가 없으면 모두 드러낸다', () => {
    // when
    chatLog.finishReply(Speeches.from([]));

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('IDLE');
  });
});

describe('답변이 만들어지는 동안', () => {
  const FIRST_SPEECH = Speeches.from([Speech.of('도하', '방금 표정 봤어?')]);

  beforeEach(() => {
    service.open();
    chatLog.send(OPEN_SENTENCE);
    chatLog.arriveReply(FIRST_SPEECH);
  });

  it('첫 대사가 도착하면 가린 채로 바로 들을 수 있다', () => {
    // when
    service.hearNext();

    // then
    expect(chatLog.isVeiled()).toBe(true);
    expect(chatLog.findClarity(0)).toBe(1);
    expect(status).toBe('VEILED');
  });

  it('한 번에 보기를 누르면 나중에 도착하는 대사도 가리지 않는다', () => {
    // given
    service.hearAll();

    // when
    chatLog.arriveReply(SPEECHES);

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('HEARD');
  });

  it('닫으면 나중에 도착하는 대사도 가리지 않는다', () => {
    // given
    service.close();

    // when
    chatLog.arriveReply(SPEECHES);

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('IDLE');
  });
});

describe('입력창에 넣을 문장을 고를 때', () => {
  const WORRY_SENTENCE = createOpenSentence('WORRY');
  const SECRET_SENTENCE = createOpenSentence('SECRET');

  beforeEach(() => {
    service.open();
  });

  it('여러 번 골라도 마지막에 고른 문장 하나만 남는다', () => {
    // when
    service.choose(WORRY_SENTENCE);
    service.choose(SECRET_SENTENCE);

    // then
    expect(chatInput.read()).toBe(SECRET_SENTENCE);
    expect(service.getState().chosenSentence).toBe(SECRET_SENTENCE);
  });

  it('같은 문장을 다시 골라도 하나만 남는다', () => {
    // when
    service.choose(WORRY_SENTENCE);
    service.choose(WORRY_SENTENCE);

    // then
    expect(chatInput.read()).toBe(WORRY_SENTENCE);
  });

  it('유저가 고친 문장은 지우지 않고 새 문장을 뒤에 붙인다', () => {
    // given
    chatInput.replace(OPEN_SENTENCE, '*내가 고친 문장*');

    // when
    service.choose(WORRY_SENTENCE);

    // then
    expect(chatInput.read()).toBe(`*내가 고친 문장*${WORRY_SENTENCE}`);
  });

  it('닫으면 고른 문장을 지운다', () => {
    // given
    service.choose(WORRY_SENTENCE);

    // when
    service.close();

    // then
    expect(chatInput.read()).toBe('');
  });

  it('유저가 고친 문장은 닫아도 지우지 않는다', () => {
    // given
    chatInput.replace(OPEN_SENTENCE, '*내가 고친 문장*');

    // when
    service.close();

    // then
    expect(chatInput.read()).toBe('*내가 고친 문장*');
  });
});

describe('다 듣고 이야기로 돌아갈 때', () => {
  const PROBE_SENTENCE = createProbeSentence(SPEECHES.get(0));

  beforeEach(() => {
    service.open();
    chatInput.replace(OPEN_SENTENCE, '');
    chatLog.send(OPEN_SENTENCE);
    chatLog.finishReply(SPEECHES);
    service.hearAll();
  });

  it('들은 말을 고르면 떠보기 문장이 들어간다', () => {
    // when
    service.choose(PROBE_SENTENCE);

    // then
    expect(chatInput.read()).toBe(PROBE_SENTENCE);
    expect(status).toBe('HEARD');
  });

  it('떠보기를 골랐다가 조금 더 듣기를 고르면 문장이 바뀐다', () => {
    // given
    service.choose(PROBE_SENTENCE);

    // when
    service.choose(MORE_SENTENCE);

    // then
    expect(chatInput.read()).toBe(MORE_SENTENCE);
  });

  it('떠보기 문장을 보내면 엿듣기가 끝난다', () => {
    // given
    service.choose(PROBE_SENTENCE);

    // when
    chatLog.send(PROBE_SENTENCE);

    // then
    expect(status).toBe('IDLE');
    expect(service.getState().chosenSentence).toBe('');
  });

  it('답변을 다시 생성하면 사라진 말로 만든 문장을 지운다', () => {
    // given
    service.choose(PROBE_SENTENCE);

    // when
    chatLog.restartReply();

    // then
    expect(chatInput.read()).toBe('');
    expect(status).toBe('WAITING');
  });
});

describe('한 줄씩 들을 때', () => {
  beforeEach(() => {
    service.open();
    chatLog.send(OPEN_SENTENCE);
    chatLog.finishReply(SPEECHES);
  });

  it('아직 듣지 않은 첫 줄을 비추고 조금씩 또렷하게 한다', () => {
    // when
    service.focusLine();
    service.clarifyLine(0.5);

    // then
    expect(chatLog.findFocusedOrder()).toBe(0);
    expect(chatLog.findClarity(0)).toBe(0.5);
    expect(chatLog.findClarity(1)).toBeUndefined();
  });

  it('한 줄을 다 들으면 그 줄만 또렷해지고 다음 줄로 넘어간다', () => {
    // when
    service.hearNext();
    service.focusLine();

    // then
    expect(chatLog.findClarity(0)).toBe(1);
    expect(chatLog.findFocusedOrder()).toBe(1);
    expect(service.getState().heardCount).toBe(1);
    expect(status).toBe('VEILED');
  });

  it('마지막 줄까지 들으면 모두 드러내고 HEARD가 된다', () => {
    // when
    service.hearNext();
    service.hearNext();

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(status).toBe('HEARD');
  });
});

describe('닫았을 때', () => {
  it('문틈이 넣은 문장만 지우고 유저가 쓴 글은 남긴다', () => {
    // given
    chatInput.append('외투를 두고 왔네.');
    service.open();

    // when
    service.close();

    // then
    expect(chatInput.read()).toBe('외투를 두고 왔네.');
  });
});

describe('엿듣기가 도중에 끝날 때', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    service.open();
    chatLog.send(OPEN_SENTENCE);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('답변에 대사가 없으면 말소리가 없었다고 알린다', () => {
    // when
    chatLog.finishReply(Speeches.from([]));

    // then
    expect(service.getState().notice).toBe('SILENT');
    expect(status).toBe('IDLE');
  });

  it('화면을 읽지 못하면 모두 드러내고 실패했다고 알린다', () => {
    // when
    chatLog.failReading();

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(service.getState().notice).toBe('FAILED');
    expect(status).toBe('IDLE');
  });

  it('60초 동안 글이 늘지 않으면 모두 드러내고 실패했다고 알린다', () => {
    // when
    vi.advanceTimersByTime(60_000);

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(service.getState().notice).toBe('FAILED');
  });

  it('60초가 넘게 걸려도 글이 계속 늘어나면 기다린다', () => {
    // when
    vi.advanceTimersByTime(50_000);
    chatLog.growReply();
    vi.advanceTimersByTime(50_000);

    // then
    expect(status).toBe('WAITING');
  });

  it('답변이 끝난 뒤에는 60초가 지나도 그대로 둔다', () => {
    // given
    chatLog.finishReply(SPEECHES);

    // when
    vi.advanceTimersByTime(60_000);

    // then
    expect(status).toBe('VEILED');
  });

  it('엿듣던 답변이 사라지면 아무 말 없이 평소로 돌아간다', () => {
    // given
    chatLog.finishReply(SPEECHES);

    // when
    chatLog.removeReply();

    // then
    expect(chatLog.isVeiled()).toBe(false);
    expect(service.getState().notice).toBeUndefined();
    expect(status).toBe('IDLE');
  });

  it('다시 엿듣기를 시작하면 앞서 알린 말은 사라진다', () => {
    // given
    chatLog.failReading();

    // when
    service.open();

    // then
    expect(service.getState().notice).toBeUndefined();
  });
});

describe('문틈을 켜지 않았을 때', () => {
  it('화면을 읽지 못해도 알리지 않는다', () => {
    // when
    chatLog.failReading();

    // then
    expect(service.getState().notice).toBeUndefined();
  });
});

describe('입력창을 찾지 못했을 때', () => {
  beforeEach(() => {
    chatInput.disappear();
  });

  it('복사할 수 있도록 고른 문장을 알려 준다', () => {
    // when
    service.open();

    // then
    expect(service.getState().isInputMissing).toBe(true);
    expect(service.getState().chosenSentence).toBe(OPEN_SENTENCE);
    expect(status).toBe('READY');
  });

  it('닫으면 평소로 돌아간다', () => {
    // given
    service.open();

    // when
    service.close();

    // then
    expect(status).toBe('IDLE');
  });
});
