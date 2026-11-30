import { useState } from 'react'
import { SharedDataProvider } from '../context/SharedDataContext'
import { useData } from '../context/DataContext'
import { firebaseReady } from '../firebase'
import {
  generateShareCode,
  getJoinedShareCode,
  normalizeShareCode,
  setJoinedShareCode,
  shareLinkFor,
} from '../lib/shareCode'
import { currentMonthKey, currentYear, yearOf } from '../lib/dates'
import { MonthlyView } from './MonthlyView'
import { YearlyView } from './YearlyView'
import { CategoriesView } from './CategoriesView'

function initialCodeFromUrl(): string | null {
  const url = new URL(window.location.href)
  const fromUrl = url.searchParams.get('shared')
  if (fromUrl) {
    const normalized = normalizeShareCode(fromUrl)
    setJoinedShareCode(normalized)
    url.searchParams.delete('shared')
    window.history.replaceState({}, '', url.toString())
    return normalized
  }
  return getJoinedShareCode()
}

export function SharedView() {
  const [code, setCode] = useState<string | null>(initialCodeFromUrl)

  if (!firebaseReady) {
    return (
      <div className="px-4 pt-10 text-center text-sm text-ink-muted">
        El espacio compartido todavía no está configurado en esta app.
      </div>
    )
  }

  if (!code) {
    return (
      <SharedEntryView
        onJoined={(c) => {
          setJoinedShareCode(c)
          setCode(c)
        }}
      />
    )
  }

  return (
    <SharedDataProvider code={code}>
      <SharedSpaceView
        code={code}
        onLeave={() => {
          setJoinedShareCode(null)
          setCode(null)
        }}
      />
    </SharedDataProvider>
  )
}

function SharedEntryView({ onJoined }: { onJoined: (code: string) => void }) {
  const [joinCode, setJoinCode] = useState('')

  return (
    <div className="px-4 pt-6">
      <h2 className="mb-1 text-lg font-semibold text-ink">Espacio compartido</h2>
      <p className="mb-6 text-sm text-ink-muted">
        Gastos que ve y edita quien tenga el código o el enlace — tu pareja, un compañero de
        piso, etc. Es independiente de tus gastos personales.
      </p>

      <button
        type="button"
        onClick={() => onJoined(generateShareCode())}
        className="w-full rounded-lg bg-accent py-3 font-medium text-accent-ink"
      >
        Crear espacio nuevo
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
        <div className="h-px flex-1 bg-border" />
        o
        <div className="h-px flex-1 bg-border" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          const normalized = normalizeShareCode(joinCode)
          if (normalized) onJoined(normalized)
        }}
      >
        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-ink-muted">Código del espacio</span>
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Ej. 7K2PLMXR"
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-center text-lg uppercase tracking-widest text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <button
          type="submit"
          disabled={normalizeShareCode(joinCode) === ''}
          className="w-full rounded-lg bg-card-hover py-2.5 font-medium text-ink disabled:opacity-40"
        >
          Unirme
        </button>
      </form>
    </div>
  )
}

type SharedTab = 'monthly' | 'yearly' | 'categories'

function SharedSpaceView({ code, onLeave }: { code: string; onLeave: () => void }) {
  const { loading } = useData()
  const [tab, setTab] = useState<SharedTab>('monthly')
  const [monthKey, setMonthKey] = useState(currentMonthKey())
  const [year, setYear] = useState(currentYear())
  const [copied, setCopied] = useState(false)

  function selectMonth(mk: string) {
    setMonthKey(mk)
    setYear(yearOf(mk))
    setTab('monthly')
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareLinkFor(code))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      window.prompt('Copia este enlace:', shareLinkFor(code))
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <div className="min-w-0">
          <div className="text-xs text-ink-muted">Espacio compartido</div>
          <div className="truncate font-mono text-sm text-ink">{code}</div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={copyLink}
            className="rounded-lg bg-card-hover px-3 py-1.5 text-xs font-medium text-ink"
          >
            {copied ? 'Copiado' : 'Copiar enlace'}
          </button>
          <button
            type="button"
            onClick={() => window.confirm('¿Salir de este espacio compartido en este dispositivo?') && onLeave()}
            className="rounded-lg bg-card-hover px-3 py-1.5 text-xs font-medium text-danger"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-1 px-4">
        {([
          { id: 'monthly' as const, label: 'Mes' },
          { id: 'yearly' as const, label: 'Año' },
          { id: 'categories' as const, label: 'Categorías' },
        ]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              tab === t.id ? 'bg-accent text-accent-ink' : 'bg-card-hover text-ink-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="px-4 pt-10 text-center text-sm text-ink-muted">Cargando espacio compartido…</p>
      ) : (
        <>
          {tab === 'monthly' && <MonthlyView monthKey={monthKey} onMonthChange={setMonthKey} />}
          {tab === 'yearly' && (
            <YearlyView year={year} onYearChange={setYear} onSelectMonth={selectMonth} />
          )}
          {tab === 'categories' && <CategoriesView />}
        </>
      )}
    </div>
  )
}
