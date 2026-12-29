import { EavesdropScene, type SceneStatus } from '@/domain/eavesdropScene';
import { createOpenSentence, DEFAULT_MOOD, isEavesdropping } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';

import { type ChatInput } from './chatInput';
import { type ChatLog } from './chatLog';

const FULL_CLARITY = 1;
const REPLY_TIMEOUT_MS = 60_000;

// 엿듣기가 도중에 끝난 이유. FAILED: 답변을 읽지 못함, SILENT: 답변에 대사가 없음
export type Notice = 'FAILED' | 'SILENT';

// 화면을 그리는 데 필요한 값만 모은 것
export type EavesdropState = {
  status: SceneStatus;
  speeches: Speeches;
  heardCount: number;
  isReplyArriving: boolean;
  chosenSentence: string;
  isInputMissing: boolean;
  notice: Notice | undefined;
};

export class EavesdropService {
  private readonly scene = new EavesdropScene();
  // 문틈이 입력창에 넣은 문장. 넣은 것이 없으면 비어 있다.
  private chosenSentence = '';
  private isInputMissing = false;
  private notice: Notice | undefined;
  private replyTimer: ReturnType<typeof setTimeout> | undefined;
  private handleChanged: (state: EavesdropState) => void = () => {};

  constructor(
    private readonly chatInput: ChatInput,
    private readonly chatLog: ChatLog,
  ) {
    this.chatLog.onSent((message) => this.send(message));
    this.chatLog.onReplyRestarted(() => this.restart());
    this.chatLog.onReplyArrived((speeches) => this.arrive(speeches));
    this.chatLog.onReplyFinished((speeches) => this.receive(speeches));
    this.chatLog.onReplyGrown(() => this.waitReply());
    this.chatLog.onReplyGone(() => this.close());
    this.chatLog.onReadFailed(() => this.stop('FAILED'));
  }

  onChanged(handler: (state: EavesdropState) => void): void {
    this.handleChanged = handler;
  }

  getState(): EavesdropState {
    return {
      status: this.scene.getStatus(),
      speeches: this.scene.getSpeeches(),
      heardCount: this.scene.getHeardCount(),
      isReplyArriving: this.scene.isReplyArriving(),
      chosenSentence: this.chosenSentence,
      isInputMissing: this.isInputMissing,
      notice: this.notice,
    };
  }

  open(): void {
    this.notice = undefined;
    this.choose(createOpenSentence(DEFAULT_MOOD));
    this.scene.prepare();
    this.applyStatus();
  }

  // 입력창에 넣는 문장은 하나뿐이라, 앞서 넣은 문장이 있으면 새 문장으로 바꾼다.
  // 유저가 그 문장을 고쳤거나 지웠다면 건드리지 않고 뒤에 붙인다.
  choose(sentence: string): void {
    this.isInputMissing = !this.chatInput.isFound();
    if (!this.isInputMissing) {
      this.putSentence(sentence);
    }
    this.chosenSentence = sentence;
    this.applyStatus();
  }

  private putSentence(sentence: string): void {
    if (this.isChosenSentenceKept()) {
      this.chatInput.replace(this.chosenSentence, sentence);
      return;
    }
    this.chatInput.append(sentence);
  }

  focusLine(): void {
    this.chatLog.focus(this.scene.getHeardCount());
  }

  clarifyLine(clarity: number): void {
    this.chatLog.reveal(this.scene.getHeardCount(), clarity);
  }

  hearNext(): void {
    this.clarifyLine(FULL_CLARITY);
    this.scene.hearNext();
    this.applyStatus();
  }

  hearAll(): void {
    this.scene.hearAll();
    this.applyStatus();
  }

  close(): void {
    this.notice = undefined;
    this.scene.close();
    this.applyStatus();
    this.removeChosenSentence();
  }

  private send(message: string): void {
    this.chosenSentence = '';
    this.notice = undefined;
    this.scene.send(isEavesdropping(message));
    this.waitReply();
    this.applyStatus();
  }

  private restart(): void {
    // 다시 생성하면 고른 말이 답변에서 사라지므로, 그 말로 만든 문장도 지운다.
    if (this.scene.isHeard()) {
      this.removeChosenSentence();
    }
    this.scene.regenerate();
    this.waitReply();
    this.applyStatus();
  }

  private arrive(speeches: Speeches): void {
    this.scene.arrive(speeches);
    this.applyStatus();
  }

  private receive(speeches: Speeches): void {
    if (speeches.isEmpty()) {
      this.stop('SILENT');
      return;
    }
    this.scene.receive(speeches);
    this.applyStatus();
  }

  // 답변의 글이 늘어날 때마다 시간을 새로 잰다. 답변이 끝난 뒤에 시간이 다 되면 아무 일도 하지 않는다.
  private waitReply(): void {
    clearTimeout(this.replyTimer);
    this.replyTimer = setTimeout(() => {
      if (this.scene.isReplyPending()) {
        this.stop('FAILED');
      }
    }, REPLY_TIMEOUT_MS);
  }

  // 엿듣기를 도중에 끝내고, 가려 둔 글을 모두 드러낸 뒤 이유를 알린다.
  private stop(notice: Notice): void {
    if (!this.scene.isExpectingReply()) {
      return;
    }
    this.close();
    this.notice = notice;
    this.applyStatus();
  }

  private isChosenSentenceKept(): boolean {
    if (this.chosenSentence === '' || !this.chatInput.isFound()) {
      return false;
    }
    return this.chatInput.read().includes(this.chosenSentence);
  }

  private removeChosenSentence(): void {
    if (this.isChosenSentenceKept()) {
      this.chatInput.replace(this.chosenSentence, '');
    }
    this.chosenSentence = '';
  }

  private applyStatus(): void {
    const status = this.scene.getStatus();
    if (status === 'WAITING') {
      this.chatLog.veil();
    }
    if (status === 'IDLE' || status === 'HEARD') {
      this.chatLog.revealAll();
    }
    this.handleChanged(this.getState());
  }
}
