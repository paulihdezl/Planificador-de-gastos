import { useState } from 'react'
import { useData } from '../context/DataContext'
import type { PlannedExpense } from '../types'

interface Props {
  monthKey: string
  editing?: PlannedExpense
  onClose: () => void
}

export function PlannedExpenseForm({ monthKey, editing, onClose }: Props) {
  const { data, addPlanned, updatePlanned, deletePlanned } = useData()
  const [name, setName] = useState(editing?.name ?? '')
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? data.categories[0]?.id ?? '')
  const [everyMonth, setEveryMonth] = useState(editing ? editing.endMonth === null : true)

  const amountValue = Number(amount)
  const canSave = name.trim() !== '' && amountValue > 0 && categoryId !== ''

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSave) return
    const payload = {
      name: name.trim(),
      amount: amountValue,
      categoryId,
      startMonth: editing?.startMonth ?? monthKey,
      endMonth: everyMonth ? null : monthKey,
    }
    if (editing) updatePlanned(editing.id, payload)
    else addPlanned(payload)
    onClose()
  }

  function handleDelete() {
    if (!editing) return
    const ok = window.confirm(
      `¿Eliminar "${editing.name}"? Los pagos que ya registraste se mantienen como gastos sueltos.`,
    )
    if (ok) {
      deletePlanned(editing.id)
      onClose()
    }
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
          {editing ? 'Editar gasto planificado' : 'Nuevo gasto planificado'}
        </h2>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-ink-muted">Nombre</span>
          <input
            autoFocus
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Gasolina"
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs text-ink-muted">Importe objetivo al mes</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="150.00"
            className="w-full rounded-lg bg-card-hover px-3 py-2.5 text-lg text-ink outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <label className="mb-5 block">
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

        <label className="mb-5 flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={everyMonth}
            onChange={(e) => setEveryMonth(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Todos los meses (no solo este)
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
