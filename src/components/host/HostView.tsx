import { useState } from 'react'
import type { AnswersMap, Player, QuizState } from '../../types/quiz'
import { AnswerGrid } from './AnswerGrid'
import { HostControlBar } from './HostControlBar'
import { QrModal } from './QrModal'

type HostViewProps = {
  quizState: QuizState
  players: Player[]
  answers: AnswersMap
  onChange: (patch: Partial<QuizState>) => void
  onToggleHighlight: (playerId: string) => void
  onReset: () => void
}

export function HostView({
  quizState,
  players,
  answers,
  onChange,
  onToggleHighlight,
  onReset,
}: HostViewProps) {
  const [qrOpen, setQrOpen] = useState(false)

  const reset = () => {
    if (window.confirm('リハーサル用データを初期化します。参加者・回答をすべて削除しますか？')) {
      onReset()
    }
  }

  return (
    <main className="host-shell">
      <HostControlBar
        quizState={quizState}
        onChange={onChange}
        onQr={() => setQrOpen(true)}
        onReset={reset}
      />
      <AnswerGrid
        players={players}
        answers={answers}
        questionNumber={quizState.questionNumber}
        revealed={quizState.isRevealed}
        onToggleHighlight={onToggleHighlight}
      />
      <QrModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </main>
  )
}
