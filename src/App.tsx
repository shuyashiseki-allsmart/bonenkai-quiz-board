import { useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { AdminLogin } from './components/host/AdminLogin'
import { HostView } from './components/host/HostView'
import { Header } from './components/Header'
import { PlayerView } from './components/player/PlayerView'
import { useQuizSync } from './hooks/useQuizSync'
import { auth, firebaseEnabled, hostEmails } from './lib/firebase'
import type { Player } from './types/quiz'
import { getStoredPlayer, storePlayer } from './utils/storage'

function App() {
  const [isAdmin, setIsAdmin] = useState(window.location.pathname.startsWith('/admin'))
  const [player, setPlayer] = useState<Player | null>(() => getStoredPlayer())
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!firebaseEnabled)
  const [actionError, setActionError] = useState<string | null>(null)
  const isHost =
    !firebaseEnabled ||
    Boolean(
      authUser?.emailVerified &&
        hostEmails.includes(authUser.email?.toLowerCase() ?? ''),
    )
  const activePlayer =
    firebaseEnabled && authUser?.isAnonymous && player
      ? { ...player, id: authUser.uid }
      : player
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
  } = useQuizSync(
    isHost,
    authUser?.isAnonymous ? activePlayer?.id : undefined,
  )

  useEffect(() => {
    const syncRoute = () => setIsAdmin(window.location.pathname.startsWith('/admin'))
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  useEffect(() => {
    if (!auth) return

    return onAuthStateChanged(
      auth,
      (user) => {
        setAuthUser(user)
        setAuthReady(true)
      },
      (error) => {
        setActionError(error.message)
        setAuthReady(true)
      },
    )
  }, [])

  useEffect(() => {
    if (!firebaseEnabled || !auth || isAdmin || !authReady || authUser) return
    void signInAnonymously(auth).catch((error: unknown) => {
      setActionError(getErrorMessage(error))
    })
  }, [authReady, authUser, isAdmin])

  useEffect(() => {
    if (!authUser?.isAnonymous) return
    const currentPlayer = getStoredPlayer()
    if (!currentPlayer || currentPlayer.id === authUser.uid) return

    const migratedPlayer = { ...currentPlayer, id: authUser.uid }
    storePlayer(migratedPlayer)
    void registerPlayer(migratedPlayer).catch((error: unknown) => {
      setActionError(getErrorMessage(error))
    })
  }, [authUser?.uid, authUser?.isAnonymous, player?.id, registerPlayer])

  const changeView = (nextAdmin: boolean) => {
    setIsAdmin(nextAdmin)
    window.history.pushState({}, '', nextAdmin ? '/admin' : '/')
    if (!nextAdmin && auth && authUser && !authUser.isAnonymous) {
      void signOut(auth).catch((error: unknown) => setActionError(getErrorMessage(error)))
    }
  }

  const register = async (name: string) => {
    const current = getStoredPlayer()
    const id = firebaseEnabled
      ? authUser?.isAnonymous
        ? authUser.uid
        : null
      : current?.id ?? crypto.randomUUID()

    if (!id) {
      throw new Error('参加者用の接続を準備中です。少し待ってから再度お試しください。')
    }

    const next: Player = { id, name }
    await registerPlayer(next)
    storePlayer(next)
    setPlayer(next)
  }

  const runAction = async (action: () => Promise<void>) => {
    setActionError(null)
    try {
      await action()
    } catch (error) {
      setActionError(getErrorMessage(error))
    }
  }

  const signInHost = (email: string, password: string) =>
    runAction(async () => {
      if (!auth) throw new Error('Firebase Authenticationが初期化されていません。')
      await signInWithEmailAndPassword(auth, email, password)
    })

  const signOutHost = () =>
    runAction(async () => {
      if (!auth) return
      await signOut(auth)
    })

  const resendVerification = () =>
    runAction(async () => {
      if (!authUser) throw new Error('ログイン状態を確認できません。')
      await sendEmailVerification(authUser)
    })

  const refreshVerification = () =>
    runAction(async () => {
      if (!authUser || !auth) throw new Error('ログイン状態を確認できません。')
      await reload(authUser)
      setAuthUser(auth.currentUser)
    })

  return (
    <div className="app">
      <Header
        isAdmin={isAdmin}
        onViewChange={changeView}
        onSignOut={firebaseEnabled && isAdmin && isHost ? () => void signOutHost() : undefined}
      />
      {(syncError || actionError) && (
        <div className="error-banner" role="alert">
          {syncError || actionError}
        </div>
      )}
      {isAdmin ? (
        firebaseEnabled && !isHost ? (
          <AdminLogin
            user={authUser}
            hostEmails={hostEmails}
            loading={!authReady}
            error={actionError}
            onSignIn={(email, password) => void signInHost(email, password)}
            onSignOut={() => void signOutHost()}
            onResendVerification={() => void resendVerification()}
            onRefreshVerification={() => void refreshVerification()}
          />
        ) : (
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
        )
      ) : !authReady && firebaseEnabled ? (
        <main className="player-shell">
          <p>参加者用の接続を準備しています…</p>
        </main>
      ) : (
        <PlayerView
          player={activePlayer}
          quizState={quizState}
          answers={answers}
          onRegister={(name) => {
            void runAction(() => register(name))
          }}
          onSubmit={(text) => {
            if (activePlayer) {
              void runAction(() => submitAnswer(quizState.questionNumber, activePlayer, text))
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

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : '操作に失敗しました。'
}

export default App
