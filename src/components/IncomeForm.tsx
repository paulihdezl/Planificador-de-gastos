import { useState } from 'react'
import { useData } from '../context/DataContext'
import { currentMonthKey, todayDateKey } from '../lib/dates'
import type { Income } from '../types'

function defaultDateFor(monthKey: string): string {
  return monthKey === currentMonthKey() ? todayDateKey() : `${monthKey}-01`
}

interface Props {
  monthKey: string
  editing?: Income
  onClose: () => void
}

export function IncomeForm({ monthKey, editing, onClose }: Props) {
  const { addIncome, updateIncome, deleteIncome } = useData()
  const [type, setType] = useState<Income['type']>(editing?.type ?? 'salary')
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [date, setDate] = useState(editing?.date ?? defaultDateFor(monthKey))
  const [note, setNote] = useState(editing?.note ?? '')

  const amountValue = Number(amount)
  const canSave = amountValue > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSave) return
    const payload = { amount: amountValue, date, note, type }
    if (editing) updateIncome(editing.id, payload)
    else addIncome(payload)
    onClose()
  }

  function handleDelete() {
    if (!editing) return
    deleteIncome(editing.id)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-t-2xl bg-card p-5 pb-8 shadow-xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <h2 className="mb-4 text-lg font-semibold text-ink">
          {editing ? 'Editar ingreso' : 'Nuevo ingreso'}
        </h2>

        <div className="mb-4 flex rounded-lg bg-card-hover p-1 text-sm">
          <button
            type="button"
            onClick={() => setType('salary')}
            className={`flex-1 rounded-md py-1.5 ${type === 'salary' ? 'bg-card text-ink shadow-sm' : 'text-ink-muted'}`}
          >
            Nómina
          </button>
          <button
            type="button"
            onClick={() => setType('extra')}
            className={`flex-1 rounded-md py-1.5 ${type === 'extra' ? 'bg-card text-ink shadow-sm' : 'text-ink-muted'}`}
          >
            Extra
          </button>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-ink-muted">Importe</span>
          <input
            autoFocus
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-lg text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-ink-muted">Fecha</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1 block text-xs text-ink-muted">Nota (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={type === 'salary' ? 'Ej. Nómina noviembre' : 'Ej. Trabajo freelance'}
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <div className="flex gap-3">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-card-hover px-4 py-2.5 text-danger"
            >
              Eliminar
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-card-hover py-2.5 text-ink"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="flex-1 rounded-lg bg-accent py-2.5 font-medium text-accent-ink disabled:opacity-40"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}
