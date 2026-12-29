import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import { enlargePhotoUrl } from './zetaPhoto';
import {
  ACTION_TAG,
  ANSWER_SELECTOR,
  LINE_SELECTOR,
  RIGHT_ALIGNED_SELECTOR,
  SPEAKER_SELECTOR,
  SPEECH_BOX_SELECTOR,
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

  isMine(): boolean {
    return this.element.querySelector(RIGHT_ALIGNED_SELECTOR) !== null && !this.hasAnswer();
  }

  veil(): void {
    this.element.setAttribute(VEILED_ATTRIBUTE, '');
  }

  focusLine(order: number): void {
    this.clearFocus();
    const line = this.findSpeechLines().at(order);
    line?.setAttribute(LISTENING_ATTRIBUTE, '');
    const isMotionReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    line?.scrollIntoView({ block: 'center', behavior: isMotionReduced ? 'instant' : 'smooth' });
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
    const lines = this.element.querySelectorAll<HTMLElement>(`${ANSWER_SELECTOR} ${LINE_SELECTOR}`);
    return [...lines].filter((line) => this.readSpeaker(line) !== '' && this.readWords(line) !== '');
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
