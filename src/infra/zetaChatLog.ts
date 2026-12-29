import { type ChatLog } from '@/application/chatLog';
import { type Speeches } from '@/domain/speeches';

import { ZetaMessage } from './zetaMessage';
import { LOG_SELECTOR, MESSAGE_SELECTOR, SEND_BUTTON_SELECTOR } from './zetaSelectors';

const NO_INDEX = -1;

export class ZetaChatLog implements ChatLog {
  private log: Element | null = null;
  private sentIndex = NO_INDEX;
  private writingIndex = NO_INDEX;
  private isVeiling = false;
  // 몇 번째 줄이 얼마나 또렷한지
  private readonly clarities = new Map<number, number>();
  private handleSent: (message: string) => void = () => {};
  private handleReplyRestarted: () => void = () => {};
  private handleReplyFinished: (speeches: Speeches) => void = () => {};

  constructor() {
    const observer = new MutationObserver(() => this.checkChange());
    observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['class', 'disabled'] });
  }

  onSent(handler: (message: string) => void): void {
    this.handleSent = handler;
  }

  onReplyRestarted(handler: () => void): void {
    this.handleReplyRestarted = handler;
  }

  onReplyFinished(handler: (speeches: Speeches) => void): void {
    this.handleReplyFinished = handler;
  }

  veil(): void {
    this.forgetClarities();
    this.isVeiling = true;
    this.veilNewReplies();
  }

  focus(order: number): void {
    this.findNewReplies().forEach((reply) => reply.focusLine(order));
  }

  reveal(order: number, clarity: number): void {
    this.clarities.set(order, clarity);
    this.findNewReplies().forEach((reply) => reply.revealLine(order, clarity));
  }

  revealAll(): void {
    this.isVeiling = false;
    this.forgetClarities();
  }

  private forgetClarities(): void {
    this.clarities.clear();
    this.findMessages().forEach((message) => message.reveal());
  }

  private checkChange(): void {
    const messages = this.findMessages();
    if (messages.length === 0) {
      return;
    }

    const log = document.querySelector(LOG_SELECTOR);
    if (log !== this.log) {
      this.log = log;
      this.sentIndex = this.findLastMine(messages)?.getIndex() ?? NO_INDEX;
    }

    this.checkSent(messages);
    this.checkReply(messages);
    this.veilNewReplies();
  }

  private checkSent(messages: ZetaMessage[]): void {
    const mine = this.findLastMine(messages);
    if (mine === undefined || mine.getIndex() <= this.sentIndex) {
      return;
    }
    this.sentIndex = mine.getIndex();
    this.handleSent(mine.readText());
  }

  private checkReply(messages: ZetaMessage[]): void {
    const last = messages[messages.length - 1];
    const index = last.getIndex();

    // 처음 받는 답변은 다 만들어진 뒤에야 hasAnswer()가 true가 된다.
    if (!last.hasAnswer()) {
      this.writingIndex = index;
      return;
    }

    // 다시 생성하는 답변은 만드는 동안에도 hasAnswer()가 true라서, 보내기 버튼이 꺼져 있는지로 알아본다.
    if (this.isSendButtonDisabled()) {
      this.startAgain(index);
      return;
    }

    // 만들어지는 모습을 본 답변만 알린다. 처음부터 끝나 있던 예전 답변은 건너뛴다.
    if (index !== this.writingIndex) {
      return;
    }
    this.writingIndex = NO_INDEX;
    this.handleReplyFinished(last.readSpeeches());
  }

  private startAgain(index: number): void {
    if (index === this.writingIndex) {
      return;
    }
    this.writingIndex = index;
    this.handleReplyRestarted();
  }

  private isSendButtonDisabled(): boolean {
    return document.querySelector<HTMLButtonElement>(SEND_BUTTON_SELECTOR)?.disabled ?? false;
  }

  private veilNewReplies(): void {
    if (!this.isVeiling) {
      return;
    }
    this.findNewReplies().forEach((reply) => this.veilReply(reply));
  }

  // 멀리 스크롤하면 제타가 답변을 지웠다가 다시 만들어서, 이미 들은 줄은 다시 드러내야 한다.
  private veilReply(reply: ZetaMessage): void {
    reply.veil();
    this.clarities.forEach((clarity, order) => reply.revealLine(order, clarity));
  }

  private findNewReplies(): ZetaMessage[] {
    return this.findMessages().filter((message) => message.getIndex() > this.sentIndex);
  }

  private findMessages(): ZetaMessage[] {
    const elements = document.querySelectorAll<HTMLElement>(`${LOG_SELECTOR} ${MESSAGE_SELECTOR}`);
    return [...elements].map((element) => new ZetaMessage(element));
  }

  private findLastMine(messages: ZetaMessage[]): ZetaMessage | undefined {
    return messages.filter((message) => message.isMine()).at(-1);
  }
}
