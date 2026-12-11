import type { AnswersMap, Player } from '../../types/quiz'
import { AnswerCard } from './AnswerCard'

type AnswerGridProps = {
  players: Player[]
  answers: AnswersMap
  questionNumber: number
  revealed: boolean
  onToggleHighlight: (playerId: string) => void
}

export function AnswerGrid({
  players,
  answers,
  questionNumber,
  revealed,
  onToggleHighlight,
}: AnswerGridProps) {
  const answeredCount = players.filter((player) => answers[`q${questionNumber}_${player.id}`]).length

  return (
    <section className="board-section">
      <div className="board-heading">
        <div>
          <p className="eyebrow">ANSWER BOARD</p>
          <h1>第 {questionNumber} 問 回答一覧</h1>
        </div>
        <div className="answer-count">
          <strong>{answeredCount}</strong>
          <span>/ {players.length} 名</span>
        </div>
      </div>
      {players.length ? (
        <div className="answer-grid">
          {players.map((player) => (
            <AnswerCard
              key={player.id}
              player={player}
              answer={answers[`q${questionNumber}_${player.id}`]}
              revealed={revealed}
              onToggleHighlight={() => onToggleHighlight(player.id)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-board">
          <span>＋</span>
          <strong>参加者を待っています</strong>
          <p>参加者画面からニックネームを登録してください</p>
        </div>
      )}
    </section>
  )
}
