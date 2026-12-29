import { type ChatInput } from './chatInput';

export class FakeChatInput implements ChatInput {
  private isMissing = false;

  constructor(private message = '') {}

  isFound(): boolean {
    return !this.isMissing;
  }

  read(): string {
    return this.message;
  }

  append(sentence: string): void {
    this.message += sentence;
  }

  replace(before: string, after: string): void {
    this.message = this.message.replace(before, () => after);
  }

  disappear(): void {
    this.isMissing = true;
  }
}
