import type { QuizState } from '../../types/quiz'

type HostControlBarProps = {
  quizState: QuizState
  onChange: (patch: Partial<QuizState>) => void
  onQr: () => void
  onReset: () => void
}

export function HostControlBar({
  quizState,
  onChange,
  onQr,
  onReset,
}: HostControlBarProps) {
  return (
    <section className="control-bar">
      <div className="question-control">
        <span className="control-label">問題番号</span>
        <button
          type="button"
          aria-label="前の問題"
          disabled={quizState.questionNumber <= 1}
          onClick={() => onChange({ questionNumber: quizState.questionNumber - 1 })}
        >
          〈
        </button>
        <strong>第 {quizState.questionNumber} 問</strong>
        <button
          type="button"
          aria-label="次の問題"
          disabled={quizState.questionNumber >= 10}
          onClick={() => onChange({ questionNumber: quizState.questionNumber + 1 })}
        >
          〉
        </button>
      </div>

      <div className="switch-control">
        <span className="control-label">回答受付</span>
        <button
          type="button"
          className={`toggle ${quizState.isAccepting ? 'active' : ''}`}
          aria-pressed={quizState.isAccepting}
          onClick={() => onChange({ isAccepting: !quizState.isAccepting })}
        >
          <i />
        </button>
        <strong>{quizState.isAccepting ? '受付中' : '締切'}</strong>
      </div>

      <div className="switch-control">
        <span className="control-label">回答表示</span>
        <button
          type="button"
          className={`toggle reveal ${quizState.isRevealed ? 'active' : ''}`}
          aria-pressed={quizState.isRevealed}
          onClick={() => onChange({ isRevealed: !quizState.isRevealed })}
        >
          <i />
        </button>
        <strong>{quizState.isRevealed ? 'オープン' : '非表示'}</strong>
      </div>

      <div className="control-actions">
        <button type="button" className="outline-button" onClick={onQr}>QRコード</button>
        <button type="button" className="danger-button" onClick={onReset}>データリセット</button>
      </div>
    </section>
  )
}
