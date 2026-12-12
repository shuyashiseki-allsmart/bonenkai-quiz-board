export type QuizState = {
  questionNumber: number
  isAccepting: boolean
  isRevealed: boolean
}

export type Player = {
  id: string
  name: string
}

export type Answer = {
  playerId: string
  text: string
  isHighlighted: boolean
  updatedAt: string
  updateCount?: number
}

export type AnswerSubmissionResult = {
  isUpdate: boolean
  updateCount: number
}

export type AnswersMap = Record<string, Answer>
