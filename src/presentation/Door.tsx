import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import { type EavesdropService, type EavesdropState } from '@/application/eavesdropService';

import { useListening } from './useListening';

type DoorProps = {
  service: EavesdropService;
  state: EavesdropState;
};

export function Door({ service, state }: DoorProps) {
  const { speeches, heardCount } = state;
  const speech = speeches.get(heardCount);
  const speaker = speech.getSpeaker();
  const { mode, isListening, press, release, toggleAuto } = useListening(service, speech);

  const guides = {
    BEFORE: { title: '누르고 있으면 들려요', hint: `${speeches.getSpeakers().length}명이 내 이야기를 하고 있어요` },
    HOLDING: { title: `${speaker}의 목소리`, hint: `${heardCount + 1} / ${speeches.count()}` },
    AUTO: { title: `${speaker}의 목소리`, hint: `${heardCount + 1} / ${speeches.count()}` },
    PAUSED: { title: '누르면 이어서 들려요', hint: `${speeches.count() - heardCount}줄 남았어요` },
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
        aria-label="문에 귀 대기. 누르고 있으면 대사가 한 줄씩 들려요"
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
        <b>{guides[mode].title}</b>
        <span>{guides[mode].hint}</span>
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
