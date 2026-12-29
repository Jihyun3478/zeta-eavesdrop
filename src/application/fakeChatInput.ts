import { type ChatInput } from './chatInput';

export class FakeChatInput implements ChatInput {
  constructor(private message = '') {}

  read(): string {
    return this.message;
  }

  append(sentence: string): void {
    this.message += sentence;
  }

  replace(before: string, after: string): void {
    this.message = this.message.replace(before, () => after);
  }
}
