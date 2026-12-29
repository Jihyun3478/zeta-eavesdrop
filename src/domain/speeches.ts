import { type Speech } from './speech';

export class SpeechNotFoundError extends Error {
  constructor(order: number) {
    super(`${order}번째 대사가 없습니다.`);
    this.name = 'SpeechNotFoundError';
  }
}

export class Speeches {
  private readonly speeches: Speech[];

  private constructor(speeches: Speech[]) {
    this.speeches = [...speeches];
  }

  static from(speeches: Speech[]): Speeches {
    return new Speeches(speeches);
  }

  isEmpty(): boolean {
    return this.speeches.length === 0;
  }

  get(order: number): Speech {
    const speech = this.speeches[order];
    if (speech === undefined) {
      throw new SpeechNotFoundError(order);
    }
    return speech;
  }

  getSpeakers(): string[] {
    return [...new Set(this.speeches.map((speech) => speech.getSpeaker()))];
  }

  count(): number {
    return this.speeches.length;
  }
}
