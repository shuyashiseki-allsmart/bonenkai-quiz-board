import { useEffect, useState } from 'react'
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
  setDemoAnswers,
  setDemoPlayers,
  setDemoState,
  resetDemoData,
} from '../utils/storage'

export function useQuizSync() {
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
    if (!firebaseEnabled || !db) {
      const refresh = () => {
        setQuizState(getDemoState())
        setPlayers(getDemoPlayers())
        setAnswers(getDemoAnswers())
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
          void setDoc(doc(firestore, 'state', 'current'), defaultQuizState).catch((error: unknown) => {
            setSyncError(getErrorMessage(error))
          })
        }
      },
      (error) => setSyncError(getErrorMessage(error)),
    )

    const unsubPlayers = onSnapshot(
      collection(firestore, 'players'),
      (snapshot) => setPlayers(snapshot.docs.map((item) => item.data() as Player)),
      (error) => setSyncError(getErrorMessage(error)),
    )

    const unsubAnswers = onSnapshot(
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

    return () => {
      unsubState()
      unsubPlayers()
      unsubAnswers()
    }
  }, [])

  const updateQuizState = async (patch: Partial<QuizState>) => {
    const next = { ...quizState, ...patch }
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'state', 'current'), next)
    } else {
      setDemoState(next)
    }
  }

  const registerPlayer = async (player: Player) => {
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'players', player.id), player)
    } else {
      const next = [...getDemoPlayers().filter((item) => item.id !== player.id), player]
      setDemoPlayers(next)
    }
  }

  const submitAnswer = async (questionNumber: number, player: Player, text: string) => {
    const answer: Answer = {
      playerId: player.id,
      text,
      isHighlighted: false,
      updatedAt: new Date().toISOString(),
    }
    if (firebaseEnabled && db) {
      await setDoc(doc(db, 'answers', `q${questionNumber}_${player.id}`), answer)
    } else {
      const next = { ...getDemoAnswers(), [`q${questionNumber}_${player.id}`]: answer }
      setDemoAnswers(next)
    }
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
