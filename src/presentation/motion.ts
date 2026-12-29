const MS_PER_CHARACTER = 40;
const MIN_LINE_MS = 700;
const MAX_LINE_MS = 2200;

// 한 줄을 듣는 시간 중 앞의 60%에서 또렷해지고, 남은 시간은 읽는 시간이다.
const CLEARING_RATIO = 0.6;

// 문을 이보다 짧게 누르면 '계속 듣기'로 본다.
export const TAP_MS = 250;

export function getLineDuration(words: string): number {
  return Math.min(MAX_LINE_MS, Math.max(MIN_LINE_MS, words.length * MS_PER_CHARACTER));
}

export function getClarity(progress: number): number {
  return Math.min(1, progress / CLEARING_RATIO);
}
