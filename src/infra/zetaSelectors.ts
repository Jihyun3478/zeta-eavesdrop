export const CHAT_INPUT_SELECTOR = 'textarea[name="message"]';

export const MESSAGE_SELECTOR = '[role="log"] [data-index]';
export const FINISHED_REPLY_SELECTOR = '.swiper-slide-active';
export const LINE_SELECTOR = '.chat p';
export const ACTION_TAG = 'EM';
export const SPEAKER_SELECTOR = 'span.caption1';
// 이름과 말풍선을 함께 감싼 상자. 내레이션에는 이 상자가 없다.
export const SPEECH_BOX_SELECTOR = `div:has(> div > ${SPEAKER_SELECTOR})`;
