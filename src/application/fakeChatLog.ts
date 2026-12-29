import { Speeches } from '@/domain/speeches';

import { type ChatLog } from './chatLog';

export class FakeChatLog implements ChatLog {
  private isVeiling = false;
  private handleSent: (message: string) => void = () => {};
  private handleReplyRestarted: () => void = () => {};
  private handleReplyFinished: (speeches: Speeches) => void = () => {};

  onSent(handler: (message: string) => void): void {
    this.handleSent = handler;
  }

  onReplyRestarted(handler: () => void): void {
    this.handleReplyRestarted = handler;
  }

  onReplyFinished(handler: (speeches: Speeches) => void): void {
    this.handleReplyFinished = handler;
  }

  veil(): void {
    this.isVeiling = true;
  }

  revealAll(): void {
    this.isVeiling = false;
  }

  isVeiled(): boolean {
    return this.isVeiling;
  }

  send(message: string): void {
    this.handleSent(message);
  }

  restartReply(): void {
    this.handleReplyRestarted();
  }

  finishReply(speeches: Speeches): void {
    this.handleReplyFinished(speeches);
  }
}
