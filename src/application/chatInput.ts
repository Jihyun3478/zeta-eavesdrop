export interface ChatInput {
  isFound(): boolean;
  read(): string;
  append(sentence: string): void;
  replace(before: string, after: string): void;
}

export class ChatInputNotFoundError extends Error {
  constructor() {
    super('입력창을 찾지 못했습니다.');
    this.name = 'ChatInputNotFoundError';
  }
}
