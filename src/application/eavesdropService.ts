import { EavesdropScene, type SceneStatus } from '@/domain/eavesdropScene';
import { isEavesdropping, OPEN_SENTENCE } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';

import { type ChatInput } from './chatInput';
import { type ChatLog } from './chatLog';

const FULL_CLARITY = 1;

// 화면을 그리는 데 필요한 값만 모은 것
export type EavesdropState = {
  status: SceneStatus;
  speeches: Speeches;
  heardCount: number;
};

export class EavesdropService {
  private readonly scene = new EavesdropScene();
  private handleChanged: (state: EavesdropState) => void = () => {};

  constructor(
    private readonly chatInput: ChatInput,
    private readonly chatLog: ChatLog,
  ) {
    this.chatLog.onSent((message) => this.send(message));
    this.chatLog.onReplyRestarted(() => this.restart());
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
    };
  }

  open(): void {
    this.chatInput.append(OPEN_SENTENCE);
    this.scene.prepare();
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
    this.chatInput.replace(OPEN_SENTENCE, '');
  }

  private send(message: string): void {
    this.scene.send(isEavesdropping(message));
    this.applyStatus();
  }

  private restart(): void {
    this.scene.regenerate();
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
