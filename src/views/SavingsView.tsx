import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { formatCurrency } from '../lib/calc'
import { SavingForm } from '../components/SavingForm'
import type { SavingsEntry } from '../types'

export function SavingsView() {
  const { data, deleteSaving } = useData()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SavingsEntry | undefined>()
  const currency = data.settings.currency

  const total = useMemo(
    () => data.savings.reduce((acc, s) => acc + s.amount, 0),
    [data.savings],
  )

  const sorted = useMemo(
    () => [...data.savings].sort((a, b) => b.date.localeCompare(a.date)),
    [data.savings],
  )

  function openNew() {
    setEditing(undefined)
    setShowForm(true)
  }

  function openEdit(entry: SavingsEntry) {
    setEditing(entry)
    setShowForm(true)
  }

  return (
    <div className="px-4 pt-4 pb-24">
      <h2 className="mb-4 text-lg font-semibold text-ink">Ahorro</h2>

      <div className="rounded-2xl bg-card p-6 text-center">
        <span className="text-sm text-ink-muted">Ahorro total</span>
        <div className="mt-1 text-4xl font-bold text-good">{formatCurrency(total, currency)}</div>
      </div>

      <h3 className="mt-6 mb-2 text-sm font-medium text-ink-muted">Movimientos</h3>
      <div className="space-y-2">
        {sorted.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-muted">
            Todavía no has registrado ningún ahorro.
          </p>
        )}
        {sorted.map((entry) => {
          const positive = entry.amount >= 0
          return (
            <div
              key={entry.id}
              role="button"
              tabIndex={0}
              onClick={() => openEdit(entry)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') openEdit(entry)
              }}
              className="flex w-full items-center justify-between rounded-xl bg-card px-4 py-3 text-left active:bg-card-hover"
            >
              <div>
                <div className="text-ink">{entry.note || (positive ? 'Ingreso' : 'Retiro')}</div>
                <div className="text-xs text-ink-muted">{entry.date}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`font-medium ${positive ? 'text-good' : 'text-danger'}`}>
                  {positive ? '+' : ''}
                  {formatCurrency(entry.amount, currency)}
                </span>
                <span
                  role="button"
                  aria-label="Eliminar"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteSaving(entry.id)
                  }}
                  className="px-1 text-ink-muted"
                >
                  ✕
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={openNew}
        aria-label="Añadir movimiento de ahorro"
        className="fixed bottom-24 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-accent-ink shadow-lg active:bg-accent-hover"
      >
        +
      </button>

      {showForm && <SavingForm editing={editing} onClose={() => setShowForm(false)} />}
    </div>
  )
}
