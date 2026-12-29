import { useEffect, useRef, useState } from 'react';

import { type EavesdropService } from '@/application/eavesdropService';

import { getClarity, getLineDuration, TAP_MS } from './motion';

// AUTO: 저절로 이어서 들음, HOLDING: 누르고 있음, PAUSED: 멈춤
type ListeningMode = 'AUTO' | 'HOLDING' | 'PAUSED';

// words는 지금 들을 order번째 줄의 말이다. 아직 도착하지 않았으면 undefined이고, 도착하면 이어서 듣는다.
export function useListening(service: EavesdropService, order: number, words: string | undefined) {
  const [mode, setMode] = useState<ListeningMode>('AUTO');
  const progress = useRef(0);
  const pressedAt = useRef(0);
  const isListening = mode === 'HOLDING' || mode === 'AUTO';

  useEffect(() => {
    if (!isListening || words === undefined) {
      return;
    }

    service.focusLine();
    const duration = getLineDuration(words);
    let previous = performance.now();

    const listen = (now: number) => {
      progress.current += Math.max(0, now - previous) / duration;
      previous = now;

      // 한 줄을 다 들으면 order가 다음 줄로 바뀌고, 이 effect가 그 줄로 다시 시작된다.
      if (progress.current >= 1) {
        progress.current = 0;
        service.hearNext();
        return;
      }
      service.clarifyLine(getClarity(progress.current));
      frame = requestAnimationFrame(listen);
    };

    let frame = requestAnimationFrame(listen);
    return () => cancelAnimationFrame(frame);
  }, [isListening, service, order, words]);

  const press = () => {
    if (mode === 'AUTO') {
      setMode('PAUSED');
      return;
    }
    pressedAt.current = performance.now();
    setMode('HOLDING');
  };

  const release = () => {
    if (mode !== 'HOLDING') {
      return;
    }
    const isTap = performance.now() - pressedAt.current < TAP_MS;
    setMode(isTap ? 'AUTO' : 'PAUSED');
  };

  const toggleAuto = () => {
    setMode(mode === 'AUTO' ? 'PAUSED' : 'AUTO');
  };

  return { mode, isListening, press, release, toggleAuto };
}
