import type {
  Answer,
  AnswerSubmissionResult,
  AnswersMap,
  Player,
  QuizState,
} from '../../types/quiz'
import { EntryForm } from './EntryForm'
import { AnswerForm } from './AnswerForm'

type PlayerViewProps = {
  player: Player | null
  quizState: QuizState
  answers: AnswersMap
  onRegister: (name: string) => void
  onSubmit: (text: string) => Promise<AnswerSubmissionResult | undefined>
  onLeave: () => void
}

export function PlayerView({
  player,
  quizState,
  answers,
  onRegister,
  onSubmit,
  onLeave,
}: PlayerViewProps) {
  if (!player) return <EntryForm onRegister={onRegister} />

  const answer = answers[`q${quizState.questionNumber}_${player.id}`] as Answer | undefined
  return (
    <AnswerForm
      player={player}
      quizState={quizState}
      answer={answer}
      onSubmit={onSubmit}
      onLeave={onLeave}
    />
  )
}
