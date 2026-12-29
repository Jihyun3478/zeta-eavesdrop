import { ANSWER_SELECTOR, CHAT_INPUT_BOX_SELECTOR, LOG_SELECTOR, SNAPSHOT_LABEL } from './zetaSelectors';

export function keepAboveChatInput(host: HTMLElement): void {
  keepAttached(() => attachAboveChatInput(host));
}

export function keepBesideSnapshot(host: HTMLElement): void {
  keepAttached(() => {
    const snapshot = findSnapshotButton();
    if (snapshot !== undefined) {
      attachBeside(host, snapshot);
      return;
    }

    // 답변이 끝났는데도 스냅샷이 없는 대화방에서는 입력창 위에 둔다.
    if (document.querySelector(ANSWER_SELECTOR) !== null) {
      attachAboveChatInput(host);
      return;
    }

    host.remove();
  });
}

// 제타가 화면을 다시 그리면 자리가 사라지므로, 화면이 바뀔 때마다 제자리에 있는지 본다.
function keepAttached(attach: () => void): void {
  attach();
  new MutationObserver(attach).observe(document.body, { childList: true, subtree: true });
}

function attachAboveChatInput(host: HTMLElement): void {
  const inputRow = document.querySelector(CHAT_INPUT_BOX_SELECTOR)?.parentElement;
  if (!inputRow) {
    attachBelowLog(host);
    return;
  }
  if (host.parentElement !== inputRow.parentElement) {
    inputRow.before(host);
  }
}

// 입력창을 찾지 못해도, 문장을 복사할 수 있도록 대화 목록 아래에 보여 준다.
function attachBelowLog(host: HTMLElement): void {
  if (!host.isConnected) {
    document.querySelector(LOG_SELECTOR)?.after(host);
  }
}

function attachBeside(host: HTMLElement, snapshot: HTMLButtonElement): void {
  if (snapshot.nextElementSibling === host) {
    return;
  }
  snapshot.after(host);
}

function findSnapshotButton(): HTMLButtonElement | undefined {
  const buttons = document.querySelectorAll<HTMLButtonElement>(`${LOG_SELECTOR} button`);
  return [...buttons].filter((button) => button.textContent.includes(SNAPSHOT_LABEL)).at(-1);
}
