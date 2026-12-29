export const CHAT_INPUT_SELECTOR = 'textarea[name="message"]';
export const CHAT_INPUT_BOX_SELECTOR = '[data-testid="composer-input-box"]';
export const SEND_BUTTON_SELECTOR = '[data-testid="chat-send-button"]';

export const LOG_SELECTOR = '[role="log"]';
export const MESSAGE_SELECTOR = '[data-index]';
export const ANSWER_SELECTOR = '.swiper-slide-active';
// 답변 하나. 다시 생성하면 맨 뒤에 하나씩 늘어난다.
export const SLIDE_SELECTOR = '.swiper-slide';
export const RIGHT_ALIGNED_SELECTOR = '.ml-auto';
export const SNAPSHOT_LABEL = '스냅샷';

export const CHAT_SELECTOR = '.chat';
export const LINE_SELECTOR = '.chat p';
// 아직 쓰는 중인 말풍선. 다 쓰면 안에 p가 생긴다.
export const WRITING_SELECTOR = '.chat:not(:has(p))';
export const ACTION_TAG = 'EM';
export const SPEAKER_SELECTOR = 'span.caption1';
// 이름과 말풍선을 함께 감싼 상자. 내레이션에는 이 상자가 없다. veil.css에도 같은 선택자가 있다.
export const SPEECH_BOX_SELECTOR = `div:has(> div > ${SPEAKER_SELECTOR})`;
