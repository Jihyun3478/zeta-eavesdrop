import { OPEN_SENTENCE } from '@/domain/sentence';
import { ZetaChatInput } from '@/infra/zetaChatInput';

const ZETA_ORIGIN = 'https://zeta-ai.io';

function start() {
  const chatInput = new ZetaChatInput();

  // 1단계 확인용 임시 버튼이다. 화면을 만드는 단계에서 문틈 버튼으로 바꾼다.
  const button = document.createElement('button');
  button.textContent = '임시: 엿듣기 문장 넣기';
  button.style.cssText =
    'position:fixed;right:16px;bottom:96px;z-index:9999;padding:8px 12px;background:#383838;color:#fff';
  button.addEventListener('click', () => chatInput.append(OPEN_SENTENCE));
  document.body.append(button);
}

if (location.ancestorOrigins.contains(ZETA_ORIGIN)) {
  start();
}
