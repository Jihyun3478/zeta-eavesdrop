import { createRoot } from 'react-dom/client';

import { EavesdropService } from '@/application/eavesdropService';
import { ZetaChatInput } from '@/infra/zetaChatInput';
import { ZetaChatLog } from '@/infra/zetaChatLog';
import { keepAboveChatInput, keepBesideSnapshot } from '@/infra/zetaDock';
import { App } from '@/presentation/App';
import styles from '@/presentation/styles.css';

const ZETA_ORIGIN = 'https://zeta-ai.io';
const KEY_EVENTS = ['keydown', 'keypress', 'keyup'];

function start() {
  const service = new EavesdropService(new ZetaChatInput(), new ZetaChatLog());

  const button = createHost();
  const panel = createHost();

  createRoot(panel.root).render(<App service={service} buttonRoot={button.root} />);
  keepBesideSnapshot(button.host);
  keepAboveChatInput(panel.host);
}

// 문틈과 제타의 스타일이 섞이지 않도록 Shadow DOM 안에 화면을 그린다.
function createHost() {
  const host = document.createElement('div');
  const style = document.createElement('style');
  style.textContent = styles;
  const root = document.createElement('div');
  host.attachShadow({ mode: 'open' }).append(style, root);
  // 문틈에서 누른 키가 제타로 전해지지 않게 한다.
  KEY_EVENTS.forEach((name) => host.addEventListener(name, (event) => event.stopPropagation()));
  return { host, root };
}

if (location.ancestorOrigins.contains(ZETA_ORIGIN)) {
  start();
}
