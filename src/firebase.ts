import { initializeApp } from 'firebase/app'
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore'

// Public web config (safe to commit — access to a shared space is gated by
// knowing its code, not by hiding these values). No Authentication is used:
// the shared space has no accounts, no passwords, just a code/link.
const firebaseConfig = {
  apiKey: 'AIzaSyBY8mtW32GkRarTkRkNmo7IbM0cpyp3zz8',
  authDomain: 'planificador-gastos-13820.firebaseapp.com',
  projectId: 'planificador-gastos-13820',
  storageBucket: 'planificador-gastos-13820.firebasestorage.app',
  messagingSenderId: '914054519428',
  appId: '1:914054519428:web:1eb250a50a7d392c0940d1',
}

export const firebaseReady = firebaseConfig.apiKey !== 'REPLACE_ME'

export const app = initializeApp(firebaseConfig)
export const db = initializeFirestore(app, { localCache: persistentLocalCache() })
