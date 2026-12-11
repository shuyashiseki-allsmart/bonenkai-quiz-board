import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { HostView } from './components/host/HostView'
import { PlayerView } from './components/player/PlayerView'
import { useQuizSync } from './hooks/useQuizSync'
import type { Player } from './types/quiz'
import { getStoredPlayer, storePlayer } from './utils/storage'

function App() {
  const [isAdmin, setIsAdmin] = useState(window.location.pathname.startsWith('/admin'))
  const [player, setPlayer] = useState<Player | null>(() => getStoredPlayer())
  const {
    quizState,
    players,
    answers,
    updateQuizState,
    registerPlayer,
    submitAnswer,
    toggleHighlight,
    resetData,
  } = useQuizSync()

  useEffect(() => {
    const syncRoute = () => setIsAdmin(window.location.pathname.startsWith('/admin'))
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  const changeView = (nextAdmin: boolean) => {
    setIsAdmin(nextAdmin)
    window.history.pushState({}, '', nextAdmin ? '/admin' : '/')
  }

  const register = async (name: string) => {
    const current = getStoredPlayer()
    const next: Player = { id: current?.id ?? crypto.randomUUID(), name }
    storePlayer(next)
    setPlayer(next)
    await registerPlayer(next)
  }

  return (
    <div className="app">
      <Header isAdmin={isAdmin} onViewChange={changeView} />
      {isAdmin ? (
        <HostView
          quizState={quizState}
          players={players}
          answers={answers}
          onChange={updateQuizState}
          onToggleHighlight={(playerId) => toggleHighlight(quizState.questionNumber, playerId)}
          onReset={resetData}
        />
      ) : (
        <PlayerView
          player={player}
          quizState={quizState}
          answers={answers}
          onRegister={register}
          onSubmit={(text) => {
            if (player) void submitAnswer(quizState.questionNumber, player, text)
          }}
          onLeave={() => {
            localStorage.removeItem('bonenkai-player')
            setPlayer(null)
          }}
        />
      )}
    </div>
  )
}

export default App
