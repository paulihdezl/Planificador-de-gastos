import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DataContext, useDataActions, type DataContextValue } from './DataContext'
import { db } from '../firebase'
import { defaultData } from '../lib/defaults'
import type { AppData } from '../types'

export function SharedDataProvider({ code, children }: { code: string; children: ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData())
  const [loading, setLoading] = useState(true)
  const lastRemoteJson = useRef('')

  useEffect(() => {
    setLoading(true)
    const ref = doc(db, 'shared', code)
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        const incoming = snap.exists() ? (snap.data() as AppData) : defaultData()
        lastRemoteJson.current = JSON.stringify(incoming)
        setData(incoming)
        setLoading(false)
        if (!snap.exists()) setDoc(ref, incoming)
      },
      () => setLoading(false),
    )
    return unsubscribe
  }, [code])

  useEffect(() => {
    if (loading) return
    const json = JSON.stringify(data)
    if (json === lastRemoteJson.current) return
    lastRemoteJson.current = json
    setDoc(doc(db, 'shared', code), data)
  }, [data, code, loading])

  const actions = useDataActions(setData)
  const value = useMemo<DataContextValue>(
    () => ({ data, loading, ...actions }),
    [data, loading, actions],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
