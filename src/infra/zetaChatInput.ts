import { type ChatInput, ChatInputNotFoundError } from '@/application/chatInput';

import { CHAT_INPUT_SELECTOR } from './zetaSelectors';

export class ZetaChatInput implements ChatInput {
  read(): string {
    return this.getTextarea().value;
  }

  append(sentence: string): void {
    const draft = this.read().trimEnd();
    if (draft === '') {
      this.write(sentence);
      return;
    }
    this.write(`${draft} ${sentence}`);
  }

  replace(before: string, after: string): void {
    const message = this.read();
    if (!message.includes(before)) {
      return;
    }
    this.write(message.replace(before, () => after).trimEnd());
  }

  private write(message: string): void {
    const textarea = this.getTextarea();
    // React가 관리하는 입력창은 원래 setter로 값을 넣고 input 이벤트를 보내야 바뀐 값을 알아챈다.
    const valueProperty = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    valueProperty?.set?.call(textarea, message);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.focus();
  }

  private getTextarea(): HTMLTextAreaElement {
    const textarea = document.querySelector<HTMLTextAreaElement>(CHAT_INPUT_SELECTOR);
    if (textarea === null) {
      throw new ChatInputNotFoundError();
    }
    return textarea;
  }
}
