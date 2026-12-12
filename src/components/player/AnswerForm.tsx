import { useEffect, useState } from 'react'
import type {
  Answer,
  AnswerSubmissionResult,
  Player,
  QuizState,
} from '../../types/quiz'

type AnswerFormProps = {
  player: Player
  quizState: QuizState
  answer?: Answer
  onSubmit: (text: string) => Promise<AnswerSubmissionResult | undefined>
  onLeave: () => void
}

export function AnswerForm({
  player,
  quizState,
  answer,
  onSubmit,
  onLeave,
}: AnswerFormProps) {
  const [text, setText] = useState(answer?.text ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    questionNumber: number
    message: string
  } | null>(null)

  useEffect(() => {
    setText(answer?.text ?? '')
  }, [answer?.text, quizState.questionNumber])

  const submit = async () => {
    if (!text.trim() || isSubmitting) return

    setIsSubmitting(true)
    setFeedback(null)
    try {
      const result = await onSubmit(text.trim())
      if (!result) return

      setFeedback({
        questionNumber: quizState.questionNumber,
        message: result.isUpdate
          ? `回答を更新しました！（${result.updateCount}回目）`
          : '回答を送信しました！',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="player-shell">
      <section className="answer-card">
        <div className="player-row">
          <div>
            <p className="eyebrow">参加者</p>
            <strong>{player.name}</strong>
          </div>
          <button type="button" className="small-link" onClick={onLeave}>
            ニックネーム変更
          </button>
        </div>

        <div className="question-heading">
          <span>第 {quizState.questionNumber} 問</span>
          <div className={`status-pill ${quizState.isAccepting ? 'accepting' : 'closed'}`}>
            <i />
            {quizState.isAccepting ? '受付中' : '受付締切'}
          </div>
        </div>

        {quizState.isAccepting ? (
          <>
            <label htmlFor="answer">回答を入力</label>
            <textarea
              id="answer"
              value={text}
              maxLength={100}
              placeholder="回答を入力してください"
              onChange={(event) => setText(event.target.value)}
            />
            <div className="textarea-meta">
              <span>{answer ? '送信済み・変更できます' : '締切まで何度でも変更できます'}</span>
              <span>{text.length}/100</span>
            </div>
            <button
              className="primary-button"
              type="button"
              disabled={!text.trim() || isSubmitting}
              aria-busy={isSubmitting}
              onClick={() => void submit()}
            >
              {isSubmitting
                ? '送信中…'
                : answer
                  ? '回答を更新する'
                  : '回答を送信する'}
            </button>
            {feedback?.questionNumber === quizState.questionNumber && (
              <p className="submit-feedback" role="status">
                {feedback.message}
              </p>
            )}
          </>
        ) : (
          <div className="closed-panel">
            <div className="closed-icon">締</div>
            <h2>回答を締め切りました</h2>
            {answer ? (
              <div className="my-answer">
                <span>あなたの回答</span>
                <strong>{answer.text}</strong>
              </div>
            ) : (
              <p>この問題の回答は送信されていません</p>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
