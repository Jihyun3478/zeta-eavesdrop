import { type Speeches } from '@/domain/speeches';

export interface ChatLog {
  onReplyFinished(handler: (speeches: Speeches) => void): void;
}
