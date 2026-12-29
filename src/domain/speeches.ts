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

  // 아직 도착하지 않은 대사일 수도 있을 때 쓴다.
  find(order: number): Speech | undefined {
    return this.speeches[order];
  }

  map<T>(convert: (speech: Speech, order: number) => T): T[] {
    return this.speeches.map(convert);
  }

  count(): number {
    return this.speeches.length;
  }
}
