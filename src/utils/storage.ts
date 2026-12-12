import type { Answer, Player, QuizState } from '../types/quiz'

const PLAYER_KEY = 'bonenkai-player'
const DEMO_STATE_KEY = 'bonenkai-demo-state'
const DEMO_PLAYERS_KEY = 'bonenkai-demo-players'
const DEMO_ANSWERS_KEY = 'bonenkai-demo-answers'

export const defaultQuizState: QuizState = {
  questionNumber: 1,
  isAccepting: false,
  isRevealed: false,
}

export function getStoredPlayer(): Player | null {
  const value = localStorage.getItem(PLAYER_KEY)
  if (!value) return null
  try {
    return JSON.parse(value) as Player
  } catch {
    return null
  }
}

export function storePlayer(player: Player) {
  localStorage.setItem(PLAYER_KEY, JSON.stringify(player))
}

export function getStoredPlayerAnswer(playerId: string, questionNumber: number) {
  return getDemoAnswers()[`q${questionNumber}_${playerId}`]
}

export function storePlayerAnswer(questionNumber: number, answer: Answer) {
  setDemoAnswers({
    ...getDemoAnswers(),
    [`q${questionNumber}_${answer.playerId}`]: answer,
  })
}

export function getDemoState(): QuizState {
  const value = localStorage.getItem(DEMO_STATE_KEY)
  if (!value) return defaultQuizState
  try {
    return { ...defaultQuizState, ...(JSON.parse(value) as Partial<QuizState>) }
  } catch {
    return defaultQuizState
  }
}

export function setDemoState(state: QuizState) {
  localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state))
  window.dispatchEvent(new Event('bonenkai-demo-change'))
}

export function getDemoPlayers(): Player[] {
  const value = localStorage.getItem(DEMO_PLAYERS_KEY)
  if (!value) return []
  try {
    return JSON.parse(value) as Player[]
  } catch {
    return []
  }
}

export function setDemoPlayers(players: Player[]) {
  localStorage.setItem(DEMO_PLAYERS_KEY, JSON.stringify(players))
  window.dispatchEvent(new Event('bonenkai-demo-change'))
}

export function getDemoAnswers(): Record<string, Answer> {
  const value = localStorage.getItem(DEMO_ANSWERS_KEY)
  if (!value) return {}
  try {
    const stored = JSON.parse(value) as Record<string, Answer>
    return Object.fromEntries(
      Object.entries(stored).map(([key, answer]) => {
        const legacyKey = key.match(/^(10|[1-9])_(.+)$/)
        return [legacyKey ? `q${legacyKey[1]}_${legacyKey[2]}` : key, answer]
      }),
    )
  } catch {
    return {}
  }
}

export function setDemoAnswers(answers: Record<string, Answer>) {
  localStorage.setItem(DEMO_ANSWERS_KEY, JSON.stringify(answers))
  window.dispatchEvent(new Event('bonenkai-demo-change'))
}

export function resetDemoData() {
  setDemoState(defaultQuizState)
  setDemoPlayers([])
  setDemoAnswers({})
}
