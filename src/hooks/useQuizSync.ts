import { useCallback, useEffect, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  getDocs,
  type DocumentData,
} from 'firebase/firestore'
import { db, firebaseEnabled } from '../lib/firebase'
import type { Answer, AnswersMap, Player, QuizState } from '../types/quiz'
import {
  defaultQuizState,
  getDemoAnswers,
  getDemoPlayers,
  getDemoState,
  getStoredPlayerAnswer,
  setDemoAnswers,
  setDemoPlayers,
  setDemoState,
  resetDemoData,
  storePlayerAnswer,
} from '../utils/storage'

export function useQuizSync(isHost: boolean, playerId?: string) {
  const [syncError, setSyncError] = useState<string | null>(null)
  const [quizState, setQuizState] = useState<QuizState>(
    firebaseEnabled ? defaultQuizState : getDemoState(),
  )
  const [players, setPlayers] = useState<Player[]>(
    firebaseEnabled ? [] : getDemoPlayers(),
  )
  const [answers, setAnswers] = useState<AnswersMap>(
    firebaseEnabled ? {} : getDemoAnswers(),
  )

  useEffect(() => {
    setSyncError(null)

    if (!firebaseEnabled || !db) {
      const refresh = () => {
        setQuizState(getDemoState())
        setPlayers(isHost ? getDemoPlayers() : [])
        if (isHost || getDemoState().isRevealed) {
          setAnswers(getDemoAnswers())
        } else if (playerId) {
          setAnswers({})
          const ownAnswer = getStoredPlayerAnswer(playerId, getDemoState().questionNumber)
          if (ownAnswer) {
            setAnswers({ [`q${getDemoState().questionNumber}_${playerId}`]: ownAnswer })
          }
        }
      }
      window.addEventListener('bonenkai-demo-change', refresh)
      window.addEventListener('storage', refresh)
      return () => {
        window.removeEventListener('bonenkai-demo-change', refresh)
        window.removeEventListener('storage', refresh)
      }
    }

    const firestore = db
    if (!firestore) return

    const unsubState = onSnapshot(
      doc(firestore, 'state', 'current'),
      (snapshot) => {
        if (snapshot.exists()) {
          setQuizState(snapshot.data() as QuizState)
        } else {
          setQuizState(defaultQuizState)
          if (isHost) {
            void setDoc(doc(firestore, 'state', 'current'), defaultQuizState).catch(
              (error: unknown) => setSyncError(getErrorMessage(error)),
            )
          }
        }
      },
      (error) => setSyncError(getErrorMessage(error)),
    )

    let unsubPlayers = () => {}
    if (isHost) {
      unsubPlayers = onSnapshot(
        collection(firestore, 'players'),
        (snapshot) => setPlayers(snapshot.docs.map((item) => item.data() as Player)),
        (error) => setSyncError(getErrorMessage(error)),
      )
    }

    let unsubAnswers = () => {}
    if (isHost || quizState.isRevealed) {
      unsubAnswers = onSnapshot(
        collection(firestore, 'answers'),
        (snapshot) => {
          const next: AnswersMap = {}
          snapshot.docs.forEach((item) => {
            const data = item.data() as DocumentData
            next[item.id] = data as Answer
          })
          setAnswers(next)
        },
        (error) => setSyncError(getErrorMessage(error)),
      )
    } else if (playerId) {
      const answerId = `q${quizState.questionNumber}_${playerId}`
      unsubAnswers = onSnapshot(
        doc(firestore, 'answers', answerId),
        (snapshot) => {
          setAnswers(snapshot.exists() ? { [answerId]: snapshot.data() as Answer } : {})
        },
        (error) => setSyncError(getErrorMessage(error)),
      )
    }

    return () => {
      unsubState()
      unsubPlayers()
      unsubAnswers()
    }
  }, [isHost, playerId, quizState.isRevealed, quizState.questionNumber])

  const updateQuizState = async (patch: Partial<QuizState>) => {
    const next = { ...quizState, ...patch }
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'state', 'current'), next)
    } else {
      setDemoState(next)
    }
  }

  const registerPlayer = useCallback(async (player: Player) => {
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'players', player.id), player)
    } else {
      const next = [...getDemoPlayers().filter((item) => item.id !== player.id), player]
      setDemoPlayers(next)
    }
  }, [])

  const submitAnswer = async (questionNumber: number, player: Player, text: string) => {
    const key = `q${questionNumber}_${player.id}`
    const previousAnswer = answers[key]
    const isUpdate = Boolean(previousAnswer)
    const updateCount = isUpdate ? (previousAnswer.updateCount ?? 0) + 1 : 0
    const answer: Answer = {
      playerId: player.id,
      text,
      isHighlighted: false,
      updatedAt: new Date().toISOString(),
      updateCount,
    }
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'answers', key), answer)
      storePlayerAnswer(questionNumber, answer)
    } else {
      const next = { ...getDemoAnswers(), [key]: answer }
      setDemoAnswers(next)
    }
    return { isUpdate, updateCount }
  }

  const toggleHighlight = async (questionNumber: number, playerId: string) => {
    const key = `q${questionNumber}_${playerId}`
    const current = answers[key]
    if (!current) return
    const nextAnswer = { ...current, isHighlighted: !current.isHighlighted }
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'answers', key), nextAnswer)
    } else {
      setDemoAnswers({ ...getDemoAnswers(), [key]: nextAnswer })
    }
  }

  const resetData = async () => {
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'state', 'current'), defaultQuizState)
      const playerDocs = await getDocs(collection(db, 'players'))
      await Promise.all(playerDocs.docs.map((item) => deleteDoc(item.ref)))
      const answerDocs = await getDocs(collection(db, 'answers'))
      await Promise.all(answerDocs.docs.map((item) => deleteDoc(item.ref)))
    } else {
      resetDemoData()
    }
  }

  return {
    quizState,
    syncError,
    players,
    answers,
    updateQuizState,
    registerPlayer,
    submitAnswer,
    toggleHighlight,
    resetData,
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Firebaseとの同期に失敗しました。'
}
