const MAX_QUOTE_LENGTH = 80;

export class InvalidSpeechError extends Error {
  constructor() {
    super('이름과 말은 비어 있을 수 없습니다.');
    this.name = 'InvalidSpeechError';
  }
}

export class Speech {
  private constructor(
    private readonly speaker: string,
    private readonly words: string,
    private readonly photoUrl: string,
  ) {
    if (speaker.trim() === '' || words.trim() === '') {
      throw new InvalidSpeechError();
    }
  }

  // 사진이 없는 인물도 있어서 photoUrl은 비어 있을 수 있다.
  static of(speaker: string, words: string, photoUrl = ''): Speech {
    return new Speech(speaker, words, photoUrl);
  }

  getSpeaker(): string {
    return this.speaker;
  }

  getWords(): string {
    return this.words;
  }

  getPhotoUrl(): string {
    return this.photoUrl;
  }

  quote(): string {
    const quote = this.words.replaceAll('*', '').replace(/\s+/g, ' ').trim();
    if (quote.length <= MAX_QUOTE_LENGTH) {
      return quote;
    }
    return `${quote.slice(0, MAX_QUOTE_LENGTH)}…`;
  }
}
