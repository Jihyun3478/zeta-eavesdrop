import { type Speeches } from '@/domain/speeches';

export interface ChatLog {
  onSent(handler: (message: string) => void): void;
  onReplyRestarted(handler: () => void): void;
  // 답변이 만들어지는 동안 완성된 대사가 늘어날 때마다, 지금까지의 대사를 알린다.
  onReplyArrived(handler: (speeches: Speeches) => void): void;
  onReplyFinished(handler: (speeches: Speeches) => void): void;
  veil(): void;
  focus(order: number): void;
  reveal(order: number, clarity: number): void;
  revealAll(): void;
}
