import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const configuredValues = Object.values(firebaseConfig)
const hasFirebaseConfig = configuredValues.some(Boolean)
const hasCompleteFirebaseConfig = configuredValues.every(Boolean)

if (hasFirebaseConfig && !hasCompleteFirebaseConfig) {
  throw new Error(
    'Firebase configuration is incomplete. Set all VITE_FIREBASE_* values in .env.local, or remove them to use demo mode.',
  )
}

export const firebaseEnabled = hasCompleteFirebaseConfig
export const app = firebaseEnabled
  ? getApps()[0] ?? initializeApp(firebaseConfig)
  : null
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
const configuredHostEmails: string =
  import.meta.env.VITE_HOST_EMAILS ?? import.meta.env.VITE_HOST_EMAIL ?? ''
export const hostEmails = configuredHostEmails
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean)
