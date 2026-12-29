import { type Mood } from '@/domain/sentence';

const MOODS: { mood: Mood; label: string }[] = [
  { mood: 'FREE', label: '자유롭게' },
  { mood: 'WORRY', label: '걱정' },
  { mood: 'COMPLAINT', label: '불만' },
  { mood: 'SECRET', label: '비밀' },
  { mood: 'AFFECTION', label: '호감' },
];

type MoodPickerProps = {
  selectedMood: Mood;
  onChoose: (mood: Mood) => void;
};

export function MoodPicker({ selectedMood, onChoose }: MoodPickerProps) {
  return (
    <div className="picker">
      <b>어떤 이야기를 엿들을까요?</b>
      <span className="hint">보내면 엿듣기가 시작돼요</span>
      <div className="moods">
        {MOODS.map(({ mood, label }) => (
          <button key={mood} className="mood" aria-pressed={mood === selectedMood} onClick={() => onChoose(mood)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
