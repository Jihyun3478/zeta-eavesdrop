import { type ChatLog } from '@/application/chatLog';
import { type Speeches } from '@/domain/speeches';

import { ZetaMessage } from './zetaMessage';
import { LOG_SELECTOR, MESSAGE_SELECTOR, SEND_BUTTON_SELECTOR } from './zetaSelectors';

const NO_INDEX = -1;

export class ZetaChatLog implements ChatLog {
  private log: Element | null = null;
  private sentIndex = NO_INDEX;
  private sentMessage = '';
  private writingIndex = NO_INDEX;
  // 다 만들어진 엿듣기 답변의 번호
  private finishedIndex = NO_INDEX;
  private writtenLength = 0;
  private arrivedCount = 0;
  private focusedOrder: number | undefined;
  private isVeiling = false;
  // 몇 번째 줄이 얼마나 또렷한지
  private readonly clarities = new Map<number, number>();
  private handleSent: (message: string) => void = () => {};
  private handleReplyRestarted: () => void = () => {};
  private handleReplyArrived: (speeches: Speeches) => void = () => {};
  private handleReplyFinished: (speeches: Speeches) => void = () => {};
  private handleReplyGrown: () => void = () => {};
  private handleReplyGone: () => void = () => {};
  private handleReadFailed: () => void = () => {};

  constructor() {
    const observer = new MutationObserver(() => this.readChange());
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['class', 'disabled'],
    });
  }

  onSent(handler: (message: string) => void): void {
    this.handleSent = handler;
  }

  onReplyRestarted(handler: () => void): void {
    this.handleReplyRestarted = handler;
  }

  onReplyArrived(handler: (speeches: Speeches) => void): void {
    this.handleReplyArrived = handler;
  }

  onReplyFinished(handler: (speeches: Speeches) => void): void {
    this.handleReplyFinished = handler;
  }

  onReplyGrown(handler: () => void): void {
    this.handleReplyGrown = handler;
  }

  onReplyGone(handler: () => void): void {
    this.handleReplyGone = handler;
  }

  onReadFailed(handler: () => void): void {
    this.handleReadFailed = handler;
  }

  veil(): void {
    this.forgetLines();
    this.isVeiling = true;
    this.veilNewReplies();
  }

  focus(order: number): void {
    this.focusedOrder = order;
    this.findNewReplies().forEach((reply) => {
      reply.focusLine(order);
      reply.scrollToLine(order);
    });
  }

  reveal(order: number, clarity: number): void {
    this.clarities.set(order, clarity);
    this.findNewReplies().forEach((reply) => reply.revealLine(order, clarity));
  }

  revealAll(): void {
    this.isVeiling = false;
    this.forgetLines();
  }

  private forgetLines(): void {
    this.focusedOrder = undefined;
    this.clarities.clear();
    this.findMessages().forEach((message) => message.reveal());
  }

  // 제타의 화면이 바뀌어서 읽지 못하더라도, 가려 둔 글은 드러낼 수 있게 한다.
  private readChange(): void {
    try {
      this.checkChange();
    } catch {
      this.handleReadFailed();
    }
  }

  private checkChange(): void {
    const messages = this.findMessages();
    if (messages.length === 0) {
      return;
    }

    const log = document.querySelector(LOG_SELECTOR);
    if (log !== this.log) {
      this.changeRoom(log, messages);
    }

    this.checkSent(messages);
    this.checkGone(messages);
    this.checkReply(messages);
    this.veilNewReplies();
  }

  private changeRoom(log: Element | null, messages: ZetaMessage[]): void {
    this.log = log;
    const mine = this.findLastMine(messages);
    if (this.isSameRoom(mine)) {
      return;
    }
    this.sentIndex = mine?.getIndex() ?? NO_INDEX;
    this.sentMessage = mine?.readText() ?? '';
    this.finishedIndex = NO_INDEX;
    this.handleReplyGone();
  }

  // 같은 방에서도 제타가 목록을 새로 만들 수 있다. 내가 마지막으로 보낸 글이 그대로면 같은 방으로 본다.
  private isSameRoom(mine: ZetaMessage | undefined): boolean {
    return mine !== undefined && mine.getIndex() === this.sentIndex && mine.readText() === this.sentMessage;
  }

  private checkSent(messages: ZetaMessage[]): void {
    const mine = this.findLastMine(messages);
    if (mine === undefined || mine.getIndex() <= this.sentIndex) {
      return;
    }
    this.sentIndex = mine.getIndex();
    this.sentMessage = mine.readText();
    this.finishedIndex = NO_INDEX;
    this.arrivedCount = 0;
    this.handleSent(this.sentMessage);
  }

  // hasAnswer()는 대화방의 마지막 답변만 true다. 그래서 위로 스크롤한 것과 답변이 사라진 것을 구분할 수 있다.
  private checkGone(messages: ZetaMessage[]): void {
    const last = messages[messages.length - 1];
    if (this.finishedIndex === NO_INDEX || !last.hasAnswer() || last.getIndex() === this.finishedIndex) {
      return;
    }
    this.finishedIndex = NO_INDEX;
    this.handleReplyGone();
  }

  private checkReply(messages: ZetaMessage[]): void {
    const last = messages[messages.length - 1];
    const index = last.getIndex();

    // 처음 받는 답변은 다 만들어진 뒤에야 hasAnswer()가 true가 된다.
    if (!last.hasAnswer()) {
      this.writingIndex = index;
      this.checkGrown(last);
      this.checkArrived(last);
      return;
    }

    // 다시 생성하는 답변은 만드는 동안에도 hasAnswer()가 true라서, 보내기 버튼이 꺼져 있는지로 알아본다.
    if (this.isSendButtonDisabled()) {
      this.startAgain(index);
      this.checkGrown(last);
      this.checkArrived(last);
      return;
    }

    // 만들어지는 모습을 본 답변만 알린다. 처음부터 끝나 있던 예전 답변은 건너뛴다.
    if (index !== this.writingIndex) {
      return;
    }

    // 이미 도착한 대사보다 적게 읽히면 제타가 화면을 아직 다 그리지 않은 것이라, 다음 변화를 기다린다.
    const speeches = last.readSpeeches();
    if (speeches.count() < this.arrivedCount) {
      return;
    }
    this.writingIndex = NO_INDEX;
    this.finishedIndex = index;
    this.handleReplyFinished(speeches);
  }

  private startAgain(index: number): void {
    if (index === this.writingIndex) {
      return;
    }
    this.writingIndex = index;
    this.arrivedCount = 0;
    this.handleReplyRestarted();
  }

  private checkGrown(reply: ZetaMessage): void {
    const length = reply.readText().length;
    if (length === this.writtenLength) {
      return;
    }
    this.writtenLength = length;
    this.handleReplyGrown();
  }

  private checkArrived(reply: ZetaMessage): void {
    // 쓰는 중인 말풍선이 없으면 내가 보낸 글이거나, 다시 생성하기 전의 답변이다.
    if (reply.getIndex() <= this.sentIndex || !reply.isWriting()) {
      return;
    }

    const speeches = reply.readSpeeches();
    if (speeches.count() === this.arrivedCount) {
      return;
    }
    this.arrivedCount = speeches.count();
    this.handleReplyArrived(speeches);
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

  // 답변이 끝나거나 멀리 스크롤하면 제타가 말풍선을 새로 만들어서, 들은 줄과 듣는 줄을 다시 표시해야 한다.
  private veilReply(reply: ZetaMessage): void {
    reply.veil(this.clarities);
    if (this.focusedOrder !== undefined) {
      reply.focusLine(this.focusedOrder);
    }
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
