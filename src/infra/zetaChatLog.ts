import { type ChatLog } from '@/application/chatLog';
import { Speech } from '@/domain/speech';
import { Speeches } from '@/domain/speeches';

import {
  ACTION_TAG,
  FINISHED_REPLY_SELECTOR,
  LINE_SELECTOR,
  MESSAGE_SELECTOR,
  SPEAKER_SELECTOR,
  SPEECH_BOX_SELECTOR,
} from './zetaSelectors';

export class ZetaChatLog implements ChatLog {
  onReplyFinished(handler: (speeches: Speeches) => void): void {
    let unfinishedIndex: string | undefined;

    const observer = new MutationObserver(() => {
      const message = this.findLastMessage();
      if (message === undefined) {
        return;
      }

      const reply = message.querySelector(FINISHED_REPLY_SELECTOR);
      if (reply === null) {
        unfinishedIndex = message.dataset.index;
        return;
      }

      // 만들어지는 모습을 본 답변만 알린다. 처음부터 끝나 있던 예전 답변은 건너뛴다.
      if (message.dataset.index !== unfinishedIndex) {
        return;
      }
      unfinishedIndex = undefined;
      handler(this.readSpeeches(reply));
    });

    observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['class'] });
  }

  private findLastMessage(): HTMLElement | undefined {
    return [...document.querySelectorAll<HTMLElement>(MESSAGE_SELECTOR)].at(-1);
  }

  private readSpeeches(reply: Element): Speeches {
    const speeches: Speech[] = [];
    reply.querySelectorAll(LINE_SELECTOR).forEach((line) => {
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
