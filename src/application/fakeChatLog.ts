import { Speeches } from '@/domain/speeches';

import { type ChatLog } from './chatLog';

export class FakeChatLog implements ChatLog {
  private isVeiling = false;
  private focusedOrder: number | undefined;
  private readonly clarities = new Map<number, number>();
  private handleSent: (message: string) => void = () => {};
  private handleReplyRestarted: () => void = () => {};
  private handleReplyArrived: (speeches: Speeches) => void = () => {};
  private handleReplyFinished: (speeches: Speeches) => void = () => {};
  private handleReplyGrown: () => void = () => {};
  private handleReplyGone: () => void = () => {};
  private handleReadFailed: () => void = () => {};

  onSent(handler: (message: string) => void): void {
    this.handleSent = handler;
  }

  onReplyRestarted(handler: () => void): void {
    this.handleReplyRestarted = handler;
  }

  onReplyArrived(handler: (speeches: Speeches) => void): void {
    this.handleReplyArrived = handler;
  }

  onReplyFinished(handler: (speeches: Speeches) => void): void {
    this.handleReplyFinished = handler;
  }

  onReplyGrown(handler: () => void): void {
    this.handleReplyGrown = handler;
  }

  onReplyGone(handler: () => void): void {
    this.handleReplyGone = handler;
  }

  onReadFailed(handler: () => void): void {
    this.handleReadFailed = handler;
  }

  veil(): void {
    this.isVeiling = true;
  }

  focus(order: number): void {
    this.focusedOrder = order;
  }

  reveal(order: number, clarity: number): void {
    this.clarities.set(order, clarity);
  }

  revealAll(): void {
    this.isVeiling = false;
  }

  isVeiled(): boolean {
    return this.isVeiling;
  }

  findFocusedOrder(): number | undefined {
    return this.focusedOrder;
  }

  findClarity(order: number): number | undefined {
    return this.clarities.get(order);
  }

  send(message: string): void {
    this.handleSent(message);
  }

  restartReply(): void {
    this.handleReplyRestarted();
  }

  arriveReply(speeches: Speeches): void {
    this.handleReplyArrived(speeches);
  }

  growReply(): void {
    this.handleReplyGrown();
  }

  removeReply(): void {
    this.handleReplyGone();
  }

  failReading(): void {
    this.handleReadFailed();
  }

  finishReply(speeches: Speeches): void {
    this.handleReplyFinished(speeches);
  }
}
