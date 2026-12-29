import { useRef, useState } from 'react';

type CopyBoxProps = {
  sentence: string;
};

// 입력창을 찾지 못했을 때, 문장을 직접 복사해서 붙여넣게 한다.
export function CopyBox({ sentence }: CopyBoxProps) {
  const [message, setMessage] = useState('입력창을 찾지 못했어요. 복사해서 붙여넣어 주세요');
  const textarea = useRef<HTMLTextAreaElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sentence);
      setMessage('복사했어요. 입력창에 붙여넣어 주세요');
    } catch {
      textarea.current?.select();
      setMessage('문장을 선택해 두었어요. 복사해서 붙여넣어 주세요');
    }
  };

  return (
    <div className="copy">
      <span className="hint" role="status">
        {message}
      </span>
      <textarea ref={textarea} readOnly rows={3} aria-label="복사할 문장" value={sentence} />
      <button className="soft" onClick={handleCopy}>
        문장 복사
      </button>
    </div>
  );
}
