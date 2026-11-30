import { initializeApp } from 'firebase/app'
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore'

// Public web config (safe to commit — access to a shared space is gated by
// knowing its code, not by hiding these values). No Authentication is used:
// the shared space has no accounts, no passwords, just a code/link.
const firebaseConfig = {
  apiKey: 'REPLACE_ME',
  authDomain: 'REPLACE_ME',
  projectId: 'REPLACE_ME',
  storageBucket: 'REPLACE_ME',
  messagingSenderId: 'REPLACE_ME',
  appId: 'REPLACE_ME',
}

export const firebaseReady = firebaseConfig.apiKey !== 'REPLACE_ME'

export const app = initializeApp(firebaseConfig)
export const db = initializeFirestore(app, { localCache: persistentLocalCache() })
