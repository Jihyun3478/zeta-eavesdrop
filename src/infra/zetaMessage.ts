import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import { enlargePhotoUrl } from './zetaPhoto';
import {
  ACTION_TAG,
  ANSWER_SELECTOR,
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

  isMine(): boolean {
    return this.element.querySelector(RIGHT_ALIGNED_SELECTOR) !== null && !this.hasAnswer();
  }

  veil(): void {
    this.element.setAttribute(VEILED_ATTRIBUTE, '');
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
    this.findSpeechLines().at(order)?.style.setProperty(CLARITY_PROPERTY, String(clarity));
  }

  reveal(): void {
    this.element.removeAttribute(VEILED_ATTRIBUTE);
    this.clearFocus();
    this.findSpeechLines().forEach((line) => line.style.removeProperty(CLARITY_PROPERTY));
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

  // 행동 묘사만 있는 말풍선과 내레이션을 뺀, 엿들을 수 있는 줄
  private findSpeechLines(): HTMLElement[] {
    const lines = this.findAnswer().querySelectorAll<HTMLElement>(LINE_SELECTOR);
    return [...lines].filter((line) => this.readSpeaker(line) !== '' && this.readWords(line) !== '');
  }

  // 가장 최근에 만든 답변. 처음 받는 답변은 만드는 동안 슬라이드가 없어서 메시지 전체를 본다.
  private findAnswer(): Element {
    return [...this.element.querySelectorAll(SLIDE_SELECTOR)].at(-1) ?? this.element;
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
