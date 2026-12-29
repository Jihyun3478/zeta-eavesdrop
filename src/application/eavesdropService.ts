import { EavesdropScene, type SceneStatus } from '@/domain/eavesdropScene';
import { createOpenSentence, DEFAULT_MOOD, isEavesdropping, type Mood } from '@/domain/sentence';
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
  mood: Mood;
};

export class EavesdropService {
  private readonly scene = new EavesdropScene();
  private mood = DEFAULT_MOOD;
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
      mood: this.mood,
    };
  }

  open(): void {
    this.mood = DEFAULT_MOOD;
    this.chatInput.append(createOpenSentence(this.mood));
    this.scene.prepare();
    this.applyStatus();
  }

  chooseMood(mood: Mood): void {
    if (mood === this.mood) {
      return;
    }
    this.changeSentence(createOpenSentence(this.mood), createOpenSentence(mood));
    this.mood = mood;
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
    this.chatInput.replace(createOpenSentence(this.mood), '');
  }

  // 유저가 문장을 이미 고쳤다면 건드리지 않고 뒤에 붙인다.
  private changeSentence(before: string, after: string): void {
    if (this.chatInput.read().includes(before)) {
      this.chatInput.replace(before, after);
      return;
    }
    this.chatInput.append(after);
  }

  private send(message: string): void {
    this.scene.send(isEavesdropping(message));
    this.applyStatus();
  }

  private restart(): void {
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
