import { createProbeSentence, MORE_SENTENCE, RETURN_SENTENCE } from '@/domain/sentence';
import { type Speeches } from '@/domain/speeches';

const WAYS_BACK = [
  { label: '조금 더 듣기', sentence: MORE_SENTENCE },
  { label: '모른 척 돌아가기', sentence: RETURN_SENTENCE },
];

type SpeechListProps = {
  speeches: Speeches;
  chosenSentence: string;
  onChoose: (sentence: string) => void;
};

export function SpeechList({ speeches, chosenSentence, onChoose }: SpeechListProps) {
  return (
    <div className="after">
      <p>마음에 걸리는 말로 떠보기</p>
      <div className="lines">
        {speeches.map((speech, order) => {
          const sentence = createProbeSentence(speech);
          return (
            <button
              key={order}
              className="line"
              aria-pressed={sentence === chosenSentence}
              onClick={() => onChoose(sentence)}
            >
              <b>{speech.getSpeaker()}</b>
              {speech.getWords()}
            </button>
          );
        })}
      </div>
      <div className="foot">
        {WAYS_BACK.map(({ label, sentence }) => (
          <button
            key={label}
            className="soft"
            aria-pressed={sentence === chosenSentence}
            onClick={() => onChoose(sentence)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
