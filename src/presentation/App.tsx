import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { type EavesdropService, type EavesdropState, type Notice } from '@/application/eavesdropService';

import { CopyBox } from './CopyBox';
import { Door } from './Door';
import { MoodPicker } from './MoodPicker';
import { SpeechList } from './SpeechList';

const NOTICES: Record<Notice, string> = {
  FAILED: '이번에는 엿듣지 못했어요',
  SILENT: '말소리가 들리지 않았어요',
};
const NOTICE_MS = 4000;

type AppProps = {
  service: EavesdropService;
  buttonRoot: Element;
};

export function App({ service, buttonRoot }: AppProps) {
  const [state, setState] = useState(() => service.getState());
  const { status, notice } = state;

  useEffect(() => {
    service.onChanged(setState);
  }, [service]);

  useEffect(() => {
    if (notice === undefined) {
      return;
    }
    const timer = setTimeout(() => service.close(), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [service, notice]);

  return (
    <>
      {status === 'IDLE' && createPortal(<OpenButton onOpen={() => service.open()} />, buttonRoot)}
      {(status !== 'IDLE' || notice !== undefined) && <Panel service={service} state={state} />}
      <LastHeard state={state} />
    </>
  );
}

function OpenButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="open" onClick={onOpen}>
      <DoorIcon />
      <span className="label">
        문틈<small>엿듣기</small>
      </span>
    </button>
  );
}

type PanelProps = {
  service: EavesdropService;
  state: EavesdropState;
};

function Panel({ service, state }: PanelProps) {
  const { status, speeches, isReplyArriving, chosenSentence, isInputMissing, notice } = state;
  const handleChoose = (sentence: string) => service.choose(sentence);

  return (
    <section className="panel" data-status={status} aria-label="문틈">
      {notice !== undefined && <Band title={NOTICES[notice]} />}
      {status === 'READY' && <MoodPicker chosenSentence={chosenSentence} onChoose={handleChoose} />}
      {status === 'VEILED' && <Door service={service} state={state} />}
      {status === 'WAITING' && <Band title="안에서 말소리가 들려요" />}
      {status === 'HEARD' && isReplyArriving && <Band title="남은 대사도 바로 보여요" />}
      {status === 'HEARD' && !isReplyArriving && (
        <SpeechList speeches={speeches} chosenSentence={chosenSentence} onChoose={handleChoose} />
      )}
      {isInputMissing && chosenSentence !== '' && <CopyBox key={chosenSentence} sentence={chosenSentence} />}
      <button className="close" aria-label="문틈 닫기" onClick={() => service.close()}>
        <CloseIcon />
      </button>
    </section>
  );
}

// 화면에는 보이지 않고, 방금 들은 줄을 화면 낭독기로 읽어 준다.
function LastHeard({ state }: { state: EavesdropState }) {
  const speech = state.speeches.find(state.heardCount - 1);
  return (
    <div className="voice" aria-live="polite">
      {speech && `${speech.getSpeaker()}: ${speech.getWords()}`}
    </div>
  );
}

function Band({ title }: { title: string }) {
  return (
    <div className="band" role="status">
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
