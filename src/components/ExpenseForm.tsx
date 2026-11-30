import { useState } from 'react'
import { useData } from '../context/DataContext'
import { currentMonthKey, todayDateKey } from '../lib/dates'

function defaultDateFor(monthKey: string): string {
  return monthKey === currentMonthKey() ? todayDateKey() : `${monthKey}-01`
}
import type { Expense, RecurringExpense } from '../types'

interface Props {
  monthKey: string
  editingExpense?: Expense
  editingRecurring?: RecurringExpense
  onClose: () => void
}

export function ExpenseForm({ monthKey, editingExpense, editingRecurring, onClose }: Props) {
  const { data, addExpense, updateExpense, addRecurring, updateRecurring } = useData()
  const editing = editingExpense ?? editingRecurring
  const [isRecurring, setIsRecurring] = useState(!!editingRecurring)
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? data.categories[0]?.id ?? '')
  const [note, setNote] = useState(editing?.note ?? '')
  const [date, setDate] = useState(editingExpense?.date ?? defaultDateFor(monthKey))
  const [endOngoing, setEndOngoing] = useState(!editingRecurring?.endMonth)
  const [endMonth, setEndMonth] = useState(editingRecurring?.endMonth ?? monthKey)

  const amountValue = Number(amount)
  const canSave = amountValue > 0 && categoryId !== ''

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSave) return

    if (isRecurring) {
      const payload = {
        categoryId,
        amount: amountValue,
        note,
        startMonth: editingRecurring?.startMonth ?? monthKey,
        endMonth: endOngoing ? null : endMonth,
      }
      if (editingRecurring) updateRecurring(editingRecurring.id, payload)
      else addRecurring(payload)
    } else {
      const payload = { categoryId, amount: amountValue, note, date }
      if (editingExpense) updateExpense(editingExpense.id, payload)
      else addExpense(payload)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-t-2xl bg-neutral-900 p-5 pb-8 shadow-xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-700" />
        <h2 className="mb-4 text-lg font-semibold text-neutral-50">
          {editing ? 'Editar gasto' : 'Nuevo gasto'}
        </h2>

        {!editing && (
          <div className="mb-4 flex rounded-lg bg-neutral-800 p-1 text-sm">
            <button
              type="button"
              onClick={() => setIsRecurring(false)}
              className={`flex-1 rounded-md py-1.5 ${!isRecurring ? 'bg-neutral-700 text-neutral-50' : 'text-neutral-400'}`}
            >
              Puntual
            </button>
            <button
              type="button"
              onClick={() => setIsRecurring(true)}
              className={`flex-1 rounded-md py-1.5 ${isRecurring ? 'bg-neutral-700 text-neutral-50' : 'text-neutral-400'}`}
            >
              Recurrente
            </button>
          </div>
        )}

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-neutral-400">Importe</span>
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
            className="w-full rounded-lg bg-neutral-800 px-3 py-2.5 text-lg text-neutral-50 outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-neutral-400">Categoría</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-lg bg-neutral-800 px-3 py-2.5 text-neutral-50 outline-none focus:ring-2 focus:ring-sky-500"
          >
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        {!isRecurring ? (
          <label className="mb-3 block">
            <span className="mb-1 block text-xs text-neutral-400">Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg bg-neutral-800 px-3 py-2.5 text-neutral-50 outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
        ) : (
          <label className="mb-3 flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={!endOngoing}
              onChange={(e) => setEndOngoing(!e.target.checked)}
              className="h-4 w-4 accent-sky-500"
            />
            Tiene fecha de fin
            {!endOngoing && (
              <input
                type="month"
                value={endMonth}
                onChange={(e) => setEndMonth(e.target.value)}
                className="ml-auto rounded-md bg-neutral-800 px-2 py-1 text-neutral-50"
              />
            )}
          </label>
        )}

        <label className="mb-5 block">
          <span className="mb-1 block text-xs text-neutral-400">Nota (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Netflix, supermercado..."
            className="w-full rounded-lg bg-neutral-800 px-3 py-2.5 text-neutral-50 outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-neutral-800 py-2.5 text-neutral-200"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="flex-1 rounded-lg bg-sky-500 py-2.5 font-medium text-white disabled:opacity-40"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}
