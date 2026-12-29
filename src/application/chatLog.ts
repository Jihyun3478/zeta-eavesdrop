import { type Speeches } from '@/domain/speeches';

export interface ChatLog {
  onSent(handler: (message: string) => void): void;
  onReplyRestarted(handler: () => void): void;
  // 답변이 만들어지는 동안 완성된 대사가 늘어날 때마다, 지금까지의 대사를 알린다.
  onReplyArrived(handler: (speeches: Speeches) => void): void;
  onReplyFinished(handler: (speeches: Speeches) => void): void;
  // 답변의 글이 조금이라도 늘어날 때마다 알린다.
  onReplyGrown(handler: () => void): void;
  // 방을 옮기거나 답변을 지워서, 엿듣던 답변이 화면의 마지막 답변이 아니게 되면 알린다.
  onReplyGone(handler: () => void): void;
  // 제타의 화면을 읽다가 오류가 나면 알린다.
  onReadFailed(handler: () => void): void;
  veil(): void;
  focus(order: number): void;
  reveal(order: number, clarity: number): void;
  revealAll(): void;
}
