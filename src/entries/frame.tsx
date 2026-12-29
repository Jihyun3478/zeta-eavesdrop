import { OPEN_SENTENCE } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';
import { ZetaChatInput } from '@/infra/zetaChatInput';
import { ZetaChatLog } from '@/infra/zetaChatLog';

const ZETA_ORIGIN = 'https://zeta-ai.io';

function start() {
  const chatInput = new ZetaChatInput();
  const chatLog = new ZetaChatLog();

  // 1, 2단계 확인용 임시 화면이다. 화면을 만드는 단계에서 문틈 버튼과 패널로 바꾼다.
  const button = document.createElement('button');
  button.textContent = '임시: 엿듣기 문장 넣기';
  button.style.cssText =
    'position:fixed;right:16px;bottom:96px;z-index:9999;padding:8px 12px;background:#383838;color:#fff';
  button.addEventListener('click', () => chatInput.append(OPEN_SENTENCE));

  const result = document.createElement('pre');
  result.textContent = '임시: 답변이 끝나면 대사가 나와요';
  result.style.cssText =
    'position:fixed;right:16px;bottom:144px;z-index:9999;max-width:320px;max-height:40vh;margin:0;overflow:auto;padding:12px;background:#383838;color:#fff;font-size:12px;white-space:pre-wrap';
  chatLog.onReplyFinished((speeches) => {
    result.textContent = describe(speeches);
  });

  document.body.append(button, result);
}

function describe(speeches: Speeches): string {
  const lines = [`임시: 대사 ${speeches.count()}줄`];
  for (let order = 0; order < speeches.count(); order += 1) {
    const speech = speeches.get(order);
    lines.push(`${order + 1}. ${speech.getSpeaker()}: ${speech.getWords()}`);
  }
  return lines.join('\n');
}

if (location.ancestorOrigins.contains(ZETA_ORIGIN)) {
  start();
}
