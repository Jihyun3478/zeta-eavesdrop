import { type Speeches } from '@/domain/speeches';

export interface ChatLog {
  onSent(handler: (message: string) => void): void;
  onReplyRestarted(handler: () => void): void;
  onReplyFinished(handler: (speeches: Speeches) => void): void;
  veil(): void;
  focus(order: number): void;
  reveal(order: number, clarity: number): void;
  revealAll(): void;
}
