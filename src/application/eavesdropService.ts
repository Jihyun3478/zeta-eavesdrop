import { EavesdropScene, type SceneStatus } from '@/domain/eavesdropScene';
import { createOpenSentence, DEFAULT_MOOD, isEavesdropping } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';

import { type ChatInput } from './chatInput';
import { type ChatLog } from './chatLog';

const FULL_CLARITY = 1;

// 화면을 그리는 데 필요한 값만 모은 것
export type EavesdropState = {
  status: SceneStatus;
  speeches: Speeches;
  heardCount: number;
  isReplyArriving: boolean;
  chosenSentence: string;
};

export class EavesdropService {
  private readonly scene = new EavesdropScene();
  // 문틈이 입력창에 넣은 문장. 넣은 것이 없으면 비어 있다.
  private chosenSentence = '';
  private handleChanged: (state: EavesdropState) => void = () => {};

  constructor(
    private readonly chatInput: ChatInput,
    private readonly chatLog: ChatLog,
  ) {
    this.chatLog.onSent((message) => this.send(message));
    this.chatLog.onReplyRestarted(() => this.restart());
    this.chatLog.onReplyArrived((speeches) => this.arrive(speeches));
    this.chatLog.onReplyFinished((speeches) => this.receive(speeches));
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
    };
  }

  open(): void {
    this.choose(createOpenSentence(DEFAULT_MOOD));
    this.scene.prepare();
    this.applyStatus();
  }

  // 입력창에 넣는 문장은 하나뿐이라, 앞서 넣은 문장이 있으면 새 문장으로 바꾼다.
  // 유저가 그 문장을 고쳤거나 지웠다면 건드리지 않고 뒤에 붙인다.
  choose(sentence: string): void {
    if (this.isChosenSentenceKept()) {
      this.chatInput.replace(this.chosenSentence, sentence);
    } else {
      this.chatInput.append(sentence);
    }
    this.chosenSentence = sentence;
    this.applyStatus();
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
    this.scene.close();
    this.applyStatus();
    this.removeChosenSentence();
  }

  private send(message: string): void {
    this.chosenSentence = '';
    this.scene.send(isEavesdropping(message));
    this.applyStatus();
  }

  private restart(): void {
    // 다시 생성하면 고른 말이 답변에서 사라지므로, 그 말로 만든 문장도 지운다.
    if (this.scene.isHeard()) {
      this.removeChosenSentence();
    }
    this.scene.regenerate();
    this.applyStatus();
  }

  private arrive(speeches: Speeches): void {
    this.scene.arrive(speeches);
    this.applyStatus();
  }

  private receive(speeches: Speeches): void {
    this.scene.receive(speeches);
    this.applyStatus();
  }

  private isChosenSentenceKept(): boolean {
    return this.chosenSentence !== '' && this.chatInput.read().includes(this.chosenSentence);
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
