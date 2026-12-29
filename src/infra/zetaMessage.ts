import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import {
  ACTION_TAG,
  ANSWER_SELECTOR,
  LINE_SELECTOR,
  RIGHT_ALIGNED_SELECTOR,
  SPEAKER_SELECTOR,
  SPEECH_BOX_SELECTOR,
} from './zetaSelectors';

const VEILED_ATTRIBUTE = 'data-munteum-veiled';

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

  reveal(): void {
    this.element.removeAttribute(VEILED_ATTRIBUTE);
  }

  readText(): string {
    return this.element.textContent;
  }

  readSpeeches(): Speeches {
    const speeches: Speech[] = [];
    this.element.querySelectorAll(`${ANSWER_SELECTOR} ${LINE_SELECTOR}`).forEach((line) => {
      const speaker = this.readSpeaker(line);
      const words = this.readWords(line);
      if (speaker === '' || words === '') {
        return;
      }
      speeches.push(Speech.of(speaker, words));
    });
    return Speeches.from(speeches);
  }

  private readSpeaker(line: Element): string {
    const speechBox = line.closest(SPEECH_BOX_SELECTOR);
    return speechBox?.querySelector(SPEAKER_SELECTOR)?.textContent.trim() ?? '';
  }

  private readWords(line: Element): string {
    const spoken = [...line.childNodes].map((node) => (node.nodeName === ACTION_TAG ? ' ' : node.textContent));
    return spoken.join('').replace(/\s+/g, ' ').trim();
  }
}
