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
  const [actionError, setActionError] = useState<string | null>(null)
  const {
    quizState,
    syncError,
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
    await registerPlayer(next)
    storePlayer(next)
    setPlayer(next)
  }

  const runAction = async (action: () => Promise<void>) => {
    setActionError(null)
    try {
      await action()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : '操作に失敗しました。')
    }
  }

  return (
    <div className="app">
      <Header isAdmin={isAdmin} onViewChange={changeView} />
      {(syncError || actionError) && (
        <div className="error-banner" role="alert">
          {syncError || actionError}
        </div>
      )}
      {isAdmin ? (
        <HostView
          quizState={quizState}
          players={players}
          answers={answers}
          onChange={(patch) => runAction(() => updateQuizState(patch))}
          onToggleHighlight={(playerId) =>
            runAction(() => toggleHighlight(quizState.questionNumber, playerId))
          }
          onReset={() => runAction(resetData)}
        />
      ) : (
        <PlayerView
          player={player}
          quizState={quizState}
          answers={answers}
          onRegister={(name) => {
            void runAction(() => register(name))
          }}
          onSubmit={(text) => {
            if (player) {
              void runAction(() => submitAnswer(quizState.questionNumber, player, text))
            }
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
