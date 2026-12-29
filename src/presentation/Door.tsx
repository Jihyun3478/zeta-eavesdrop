import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import { type EavesdropService, type EavesdropState } from '@/application/eavesdropService';

import { useListening } from './useListening';

type DoorProps = {
  service: EavesdropService;
  state: EavesdropState;
};

export function Door({ service, state }: DoorProps) {
  const { speeches, heardCount, isReplyArriving } = state;
  const nextSpeech = speeches.find(heardCount);
  const { mode, isListening, press, release, toggleAuto } = useListening(service, heardCount, nextSpeech?.getWords());

  // 다음 줄을 기다리는 동안에는 방금 말한 사람을 계속 보여 준다.
  const speech = nextSpeech ?? speeches.get(heardCount - 1);
  const speaker = speech.getSpeaker();
  const title = isListening ? `${speaker}의 목소리` : '누르면 이어서 들려요';

  const getHint = () => {
    if (nextSpeech === undefined) {
      return '다음 말을 기다리고 있어요';
    }
    if (!isListening) {
      return `${speeches.count() - heardCount}줄 남았어요`;
    }
    if (isReplyArriving) {
      return `${heardCount + 1}번째 말`;
    }
    return `${heardCount + 1} / ${speeches.count()}`;
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    // 누른 채로 손가락이 문 밖으로 나가도 손을 뗀 것을 알 수 있게 한다.
    event.currentTarget.setPointerCapture(event.pointerId);
    press();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isPressKey(event)) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      press();
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    if (!isPressKey(event)) {
      return;
    }
    event.preventDefault();
    release();
  };

  return (
    <div className="stage" data-listening={isListening}>
      <button
        className="door"
        aria-label="문에 귀 대기. 누르면 멈추고, 다시 누르고 있으면 이어서 들려요"
        onPointerDown={handlePointerDown}
        onPointerUp={release}
        onPointerCancel={release}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={release}
      >
        <span className="spill" />
        <span className="frame">
          <Person key={speaker} photoUrl={speech.getPhotoUrl()} />
          <span className="leaf">
            <span className="board" />
            <span className="board" />
          </span>
        </span>
      </button>
      <div className="say">
        <b>{title}</b>
        <span>{getHint()}</span>
      </div>
      <div className="act">
        <button className="soft" onClick={toggleAuto}>
          {mode === 'AUTO' ? '멈추기' : '계속 듣기'}
        </button>
        <button className="soft plain" onClick={() => service.hearAll()}>
          한 번에 보기
        </button>
      </div>
    </div>
  );
}

// 틈으로 보이는, 지금 말하는 사람. 사진이 없거나 불러오지 못하면 그림자만 보인다.
function Person({ photoUrl }: { photoUrl: string }) {
  const [hasPhoto, setHasPhoto] = useState(photoUrl !== '');

  if (!hasPhoto) {
    return <span className="person shadow" />;
  }
  return (
    <span className="person">
      <img src={photoUrl} alt="" draggable={false} onError={() => setHasPhoto(false)} />
    </span>
  );
}

function isPressKey(event: KeyboardEvent): boolean {
  return event.key === ' ' || event.key === 'Enter';
}
