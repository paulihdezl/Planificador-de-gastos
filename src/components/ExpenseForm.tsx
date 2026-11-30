import { useState } from 'react'
import { useData } from '../context/DataContext'
import { currentMonthKey, todayDateKey } from '../lib/dates'

function defaultDateFor(monthKey: string): string {
  return monthKey === currentMonthKey() ? todayDateKey() : `${monthKey}-01`
}
import type { Expense, PlannedExpense, RecurringExpense } from '../types'

interface Props {
  monthKey: string
  editingExpense?: Expense
  editingRecurring?: RecurringExpense
  forPlanned?: PlannedExpense
  onClose: () => void
}

export function ExpenseForm({ monthKey, editingExpense, editingRecurring, forPlanned, onClose }: Props) {
  const { data, addExpense, updateExpense, addRecurring, updateRecurring } = useData()
  const editing = editingExpense ?? editingRecurring
  const linkedPlanned =
    forPlanned ??
    (editingExpense?.plannedExpenseId
      ? data.planned.find((p) => p.id === editingExpense.plannedExpenseId)
      : undefined)
  const [isRecurring, setIsRecurring] = useState(!!editingRecurring)
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [categoryId, setCategoryId] = useState(
    linkedPlanned?.categoryId ?? editing?.categoryId ?? data.categories[0]?.id ?? '',
  )
  const [note, setNote] = useState(editing?.note ?? linkedPlanned?.name ?? '')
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
      else addRecurring({ ...payload, paidMonths: [] })
    } else {
      const payload = {
        categoryId,
        amount: amountValue,
        note,
        date,
        plannedExpenseId: linkedPlanned?.id ?? editingExpense?.plannedExpenseId ?? null,
      }
      if (editingExpense) updateExpense(editingExpense.id, payload)
      else addExpense({ ...payload, paid: false })
    }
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
          {linkedPlanned
            ? `Pago de ${linkedPlanned.name}`
            : editing
              ? 'Editar gasto'
              : 'Nuevo gasto'}
        </h2>

        {!editing && !forPlanned && (
          <div className="mb-4 flex rounded-lg bg-card-hover p-1 text-sm">
            <button
              type="button"
              onClick={() => setIsRecurring(false)}
              className={`flex-1 rounded-md py-1.5 ${!isRecurring ? 'bg-card text-ink shadow-sm' : 'text-ink-muted'}`}
            >
              Puntual
            </button>
            <button
              type="button"
              onClick={() => setIsRecurring(true)}
              className={`flex-1 rounded-md py-1.5 ${isRecurring ? 'bg-card text-ink shadow-sm' : 'text-ink-muted'}`}
            >
              Recurrente
            </button>
          </div>
        )}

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

        {linkedPlanned ? (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-card-hover px-3 py-2.5 text-ink">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: data.categories.find((c) => c.id === categoryId)?.color,
              }}
            />
            {data.categories.find((c) => c.id === categoryId)?.name}
          </div>
        ) : (
          <label className="mb-3 block">
            <span className="mb-1 block text-xs text-ink-muted">Categoría</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
            >
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {!isRecurring ? (
          <label className="mb-3 block">
            <span className="mb-1 block text-xs text-ink-muted">Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
        ) : (
          <label className="mb-3 flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={!endOngoing}
              onChange={(e) => setEndOngoing(!e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Tiene fecha de fin
            {!endOngoing && (
              <input
                type="month"
                value={endMonth}
                onChange={(e) => setEndMonth(e.target.value)}
                className="ml-auto rounded-md bg-card-hover px-2 py-1 text-ink"
              />
            )}
          </label>
        )}

        <label className="mb-5 block">
          <span className="mb-1 block text-xs text-ink-muted">Nota (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Netflix, supermercado..."
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <div className="flex gap-3">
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
