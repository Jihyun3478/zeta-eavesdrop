import { EavesdropScene, type SceneStatus } from '@/domain/eavesdropScene';
import { isEavesdropping, OPEN_SENTENCE } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';

import { type ChatInput } from './chatInput';
import { type ChatLog } from './chatLog';

export class EavesdropService {
  private readonly scene = new EavesdropScene();
  private handleStatusChanged: (status: SceneStatus) => void = () => {};

  constructor(
    private readonly chatInput: ChatInput,
    private readonly chatLog: ChatLog,
  ) {
    this.chatLog.onSent((message) => this.send(message));
    this.chatLog.onReplyRestarted(() => this.restart());
    this.chatLog.onReplyFinished((speeches) => this.receive(speeches));
  }

  onStatusChanged(handler: (status: SceneStatus) => void): void {
    this.handleStatusChanged = handler;
  }

  open(): void {
    this.chatInput.append(OPEN_SENTENCE);
    this.scene.prepare();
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
    this.handleStatusChanged(status);
  }
}
