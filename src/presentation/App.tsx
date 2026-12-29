import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { type EavesdropService } from '@/application/eavesdropService';

import { Door } from './Door';
import { MoodPicker } from './MoodPicker';
import { SpeechList } from './SpeechList';

type AppProps = {
  service: EavesdropService;
  buttonRoot: Element;
};

export function App({ service, buttonRoot }: AppProps) {
  const [state, setState] = useState(() => service.getState());
  const { status, speeches, isReplyArriving, chosenSentence } = state;
  const handleChoose = (sentence: string) => service.choose(sentence);

  useEffect(() => {
    service.onChanged(setState);
  }, [service]);

  if (status === 'IDLE') {
    return createPortal(
      <button className="open" onClick={() => service.open()}>
        <DoorIcon />
        <span className="label">
          문틈<small>엿듣기</small>
        </span>
      </button>,
      buttonRoot,
    );
  }

  return (
    <section className="panel" data-status={status} aria-label="문틈">
      {status === 'READY' && <MoodPicker chosenSentence={chosenSentence} onChoose={handleChoose} />}
      {status === 'VEILED' && <Door service={service} state={state} />}
      {status === 'WAITING' && <Band title="안에서 말소리가 들려요" />}
      {status === 'HEARD' && isReplyArriving && <Band title="남은 대사도 바로 보여요" />}
      {status === 'HEARD' && !isReplyArriving && (
        <SpeechList speeches={speeches} chosenSentence={chosenSentence} onChoose={handleChoose} />
      )}
      <button className="close" aria-label="문틈 닫기" onClick={() => service.close()}>
        <CloseIcon />
      </button>
    </section>
  );
}

function Band({ title }: { title: string }) {
  return (
    <div className="band">
      <GapIcon />
      <b>{title}</b>
    </div>
  );
}

function DoorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M2.5 1h11v14h-2V3h-1.6v12H2.5z" />
    </svg>
  );
}

function GapIcon() {
  return (
    <svg className="gap" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path d="M4 2h14v18H4z" fill="#48484a" />
      <path className="slit" d="M13.5 2H18v18h-4.5z" fill="#8f73ff" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 4l10 10M14 4L4 14" />
    </svg>
  );
}
