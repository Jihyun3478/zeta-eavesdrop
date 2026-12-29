import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import { enlargePhotoUrl } from './zetaPhoto';
import {
  ACTION_TAG,
  ANSWER_SELECTOR,
  CHAT_SELECTOR,
  LINE_SELECTOR,
  RIGHT_ALIGNED_SELECTOR,
  SLIDE_SELECTOR,
  SPEAKER_SELECTOR,
  SPEECH_BOX_SELECTOR,
  WRITING_SELECTOR,
} from './zetaSelectors';

const VEILED_ATTRIBUTE = 'data-munteum-veiled';
const LISTENING_ATTRIBUTE = 'data-munteum-listening';
const CLARITY_PROPERTY = '--munteum-clarity';
const HIDDEN_ATTRIBUTE = 'aria-hidden';
const FULL_CLARITY = 1;

export class ZetaMessage {
  constructor(private readonly element: HTMLElement) {}

  getIndex(): number {
    return Number(this.element.dataset.index);
  }

  hasAnswer(): boolean {
    return this.element.querySelector(ANSWER_SELECTOR) !== null;
  }

  isWriting(): boolean {
    return this.findAnswer().querySelector(WRITING_SELECTOR) !== null;
  }

  // 끝난 답변에도 오른쪽 정렬 표시가 있고, .swiper-slide-active는 조금 늦게 붙을 수 있다. 그래서 슬라이드가 있는지로 가려낸다.
  isMine(): boolean {
    const hasSlide = this.element.querySelector(SLIDE_SELECTOR) !== null;
    return this.element.querySelector(RIGHT_ALIGNED_SELECTOR) !== null && !hasSlide;
  }

  // clarities에는 이미 들은 줄이 얼마나 또렷한지 들어 있다. 나머지 줄은 모두 가린다.
  veil(clarities: ReadonlyMap<number, number>): void {
    this.element.setAttribute(VEILED_ATTRIBUTE, '');
    this.findSpeechLines().forEach((line, order) => this.showLine(line, clarities.get(order) ?? 0));
    this.findChats().forEach((chat) => this.hideWhileWriting(chat));
  }

  focusLine(order: number): void {
    this.clearFocus();
    this.findSpeechLines().at(order)?.setAttribute(LISTENING_ATTRIBUTE, '');
  }

  // 이미 보이는 줄이면 움직이지 않는다.
  scrollToLine(order: number): void {
    const isMotionReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.findSpeechLines()
      .at(order)
      ?.scrollIntoView({ block: 'nearest', behavior: isMotionReduced ? 'instant' : 'smooth' });
  }

  revealLine(order: number, clarity: number): void {
    const line = this.findSpeechLines().at(order);
    if (line !== undefined) {
      this.showLine(line, clarity);
    }
  }

  // 답변을 읽다가 오류가 났을 때도 드러낼 수 있도록, 이름과 대사를 읽지 않고 붙여 둔 표시만 지운다.
  reveal(): void {
    this.element.removeAttribute(VEILED_ATTRIBUTE);
    this.clearFocus();
    this.element.querySelectorAll<HTMLElement>(`${CHAT_SELECTOR}, ${LINE_SELECTOR}`).forEach((marked) => {
      marked.style.removeProperty(CLARITY_PROPERTY);
      marked.removeAttribute(HIDDEN_ATTRIBUTE);
    });
  }

  readText(): string {
    return this.element.textContent;
  }

  readSpeeches(): Speeches {
    return Speeches.from(
      this.findSpeechLines().map((line) =>
        Speech.of(this.readSpeaker(line), this.readWords(line), this.readPhotoUrl(line)),
      ),
    );
  }

  private showLine(line: HTMLElement, clarity: number): void {
    line.style.setProperty(CLARITY_PROPERTY, String(clarity));
    if (clarity >= FULL_CLARITY) {
      line.removeAttribute(HIDDEN_ATTRIBUTE);
      return;
    }
    line.setAttribute(HIDDEN_ATTRIBUTE, 'true');
  }

  // 아직 쓰는 중인 말풍선에는 줄(p)이 없어서, 화면 낭독기가 미리 읽지 않도록 통째로 숨긴다.
  private hideWhileWriting(chat: Element): void {
    if (chat.matches(WRITING_SELECTOR) && chat.closest(SPEECH_BOX_SELECTOR) !== null) {
      chat.setAttribute(HIDDEN_ATTRIBUTE, 'true');
      return;
    }
    chat.removeAttribute(HIDDEN_ATTRIBUTE);
  }

  private findChats(): Element[] {
    return [...this.findAnswer().querySelectorAll(CHAT_SELECTOR)];
  }

  // 행동 묘사만 있는 말풍선과 내레이션을 뺀, 엿들을 수 있는 줄
  private findSpeechLines(): HTMLElement[] {
    const lines = this.findAnswer().querySelectorAll<HTMLElement>(LINE_SELECTOR);
    return [...lines].filter((line) => this.readSpeaker(line) !== '' && this.readWords(line) !== '');
  }

  // 가장 최근에 만든 답변. 처음 받는 답변은 만드는 동안 슬라이드가 없어서 메시지 전체를 본다.
  private findAnswer(): Element {
    const slides = [...this.element.querySelectorAll(SLIDE_SELECTOR)];
    // 답변이 끝나는 순간에는 맨 뒤의 슬라이드가 비어 있을 수 있어서, 말풍선이 있는 슬라이드만 본다.
    return slides.filter((slide) => slide.querySelector(CHAT_SELECTOR) !== null).at(-1) ?? this.element;
  }

  private clearFocus(): void {
    this.element
      .querySelectorAll(`[${LISTENING_ATTRIBUTE}]`)
      .forEach((line) => line.removeAttribute(LISTENING_ATTRIBUTE));
  }

  private readSpeaker(line: Element): string {
    const speechBox = line.closest(SPEECH_BOX_SELECTOR);
    return speechBox?.querySelector(SPEAKER_SELECTOR)?.textContent.trim() ?? '';
  }

  // 프로필 사진은 이름과 말풍선을 감싼 상자 바로 앞에 있다.
  private readPhotoUrl(line: Element): string {
    const photoBox = line.closest(SPEECH_BOX_SELECTOR)?.previousElementSibling;
    return enlargePhotoUrl(photoBox?.querySelector('img')?.src ?? '');
  }

  private readWords(line: Element): string {
    const spoken = [...line.childNodes].map((node) => (node.nodeName === ACTION_TAG ? ' ' : node.textContent));
    return spoken.join('').replace(/\s+/g, ' ').trim();
  }
}
