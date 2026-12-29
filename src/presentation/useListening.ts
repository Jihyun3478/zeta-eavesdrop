import { useEffect, useRef, useState } from 'react';

import { type EavesdropService } from '@/application/eavesdropService';
import { type Speech } from '@/domain/speech';

import { getClarity, getLineDuration, TAP_MS } from './motion';

// BEFORE: 아직 듣지 않음, HOLDING: 누르고 있음, AUTO: 계속 듣기, PAUSED: 듣다가 멈춤
type ListeningMode = 'BEFORE' | 'HOLDING' | 'AUTO' | 'PAUSED';

export function useListening(service: EavesdropService, speech: Speech) {
  const [mode, setMode] = useState<ListeningMode>('BEFORE');
  const progress = useRef(0);
  const pressedAt = useRef(0);
  const isListening = mode === 'HOLDING' || mode === 'AUTO';

  useEffect(() => {
    if (!isListening) {
      return;
    }

    service.focusLine();
    const duration = getLineDuration(speech.getWords());
    let previous = performance.now();

    const listen = (now: number) => {
      progress.current += Math.max(0, now - previous) / duration;
      previous = now;

      // 한 줄을 다 들으면 speech가 다음 줄로 바뀌고, 이 effect가 그 줄로 다시 시작된다.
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
  }, [isListening, service, speech]);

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
