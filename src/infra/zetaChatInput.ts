import { type ChatInput, ChatInputNotFoundError } from '@/application/chatInput';

import { CHAT_INPUT_SELECTOR } from './zetaSelectors';

export class ZetaChatInput implements ChatInput {
  isFound(): boolean {
    return this.findTextarea() !== null;
  }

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
    this.ignoreHeldEnter();
    textarea.focus();
  }

  // 문틈의 버튼을 Enter로 누르면, 떼기 전에 입력창으로 옮겨 가서 글이 바로 보내질 수 있다.
  private ignoreHeldEnter(): void {
    const block = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && event.repeat) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', block, true);
    window.addEventListener('keyup', () => window.removeEventListener('keydown', block, true), { once: true });
  }

  private getTextarea(): HTMLTextAreaElement {
    const textarea = this.findTextarea();
    if (textarea === null) {
      throw new ChatInputNotFoundError();
    }
    return textarea;
  }

  private findTextarea(): HTMLTextAreaElement | null {
    return document.querySelector<HTMLTextAreaElement>(CHAT_INPUT_SELECTOR);
  }
}
