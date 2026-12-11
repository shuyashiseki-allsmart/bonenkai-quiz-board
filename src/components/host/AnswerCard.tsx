import type { Answer, Player } from '../../types/quiz'

type AnswerCardProps = {
  player: Player
  answer?: Answer
  revealed: boolean
  onToggleHighlight: () => void
}

export function AnswerCard({
  player,
  answer,
  revealed,
  onToggleHighlight,
}: AnswerCardProps) {
  return (
    <button
      type="button"
      className={[
        'answer-card-grid',
        answer ? 'answered' : 'unanswered',
        revealed ? 'revealed' : '',
        answer?.isHighlighted ? 'highlighted' : '',
      ].join(' ')}
      onClick={() => answer && revealed && onToggleHighlight()}
      disabled={!answer || !revealed}
    >
      <div className="card-head">
        <strong>{player.name}</strong>
        <span className={answer ? 'submitted' : ''}>{answer ? '回答済み' : '未回答'}</span>
      </div>
      {revealed ? (
        <p className={answer ? 'answer-text' : 'answer-text muted'}>
          {answer?.text || '回答なし'}
        </p>
      ) : (
        <div className="hidden-answer" aria-label="回答は非表示です">
          <i /><i /><i />
        </div>
      )}
    </button>
  )
}
