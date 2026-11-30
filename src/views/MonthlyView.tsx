import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { monthSummary, formatCurrency } from '../lib/calc'
import { MonthSwitcher } from '../components/MonthSwitcher'
import { BudgetBar } from '../components/BudgetBar'
import { ExpenseForm } from '../components/ExpenseForm'
import type { Expense, RecurringExpense } from '../types'

export function MonthlyView({
  monthKey,
  onMonthChange,
}: {
  monthKey: string
  onMonthChange: (m: string) => void
}) {
  const { data, deleteExpense, deleteRecurring } = useData()
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>()
  const [editingRecurring, setEditingRecurring] = useState<RecurringExpense | undefined>()

  const summary = useMemo(() => monthSummary(data, monthKey), [data, monthKey])
  const currency = data.settings.currency

  const items = [
    ...summary.oneTime.map((e) => ({ kind: 'one-time' as const, item: e })),
    ...summary.recurring.map((r) => ({ kind: 'recurring' as const, item: r })),
  ].sort((a, b) => {
    const da = a.kind === 'one-time' ? a.item.date : `${monthKey}-01`
    const db = b.kind === 'one-time' ? b.item.date : `${monthKey}-01`
    return db.localeCompare(da)
  })

  function openNew() {
    setEditingExpense(undefined)
    setEditingRecurring(undefined)
    setShowForm(true)
  }

  function openEdit(entry: typeof items[number]) {
    if (entry.kind === 'one-time') {
      setEditingExpense(entry.item)
      setEditingRecurring(undefined)
    } else {
      setEditingRecurring(entry.item)
      setEditingExpense(undefined)
    }
    setShowForm(true)
  }

  const over = summary.budgetTotal > 0 && summary.total > summary.budgetTotal

  return (
    <div className="pb-24">
      <div className="px-4 pt-4">
        <MonthSwitcher monthKey={monthKey} onChange={onMonthChange} />

        <div className="mt-4 rounded-2xl bg-neutral-900 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-400">Total del mes</span>
            {summary.budgetTotal > 0 && (
              <span className={`text-sm ${over ? 'text-red-400' : 'text-neutral-400'}`}>
                presupuesto {formatCurrency(summary.budgetTotal, currency)}
              </span>
            )}
          </div>
          <div className={`mt-1 text-3xl font-bold ${over ? 'text-red-400' : 'text-neutral-50'}`}>
            {formatCurrency(summary.total, currency)}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {summary.byCategory
            .filter((c) => c.amount > 0 || c.budget)
            .map((c) => (
              <div key={c.category.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-neutral-200">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.category.color }}
                    />
                    {c.category.name}
                  </span>
                  <span className="text-neutral-400">
                    {formatCurrency(c.amount, currency)}
                    {c.budget ? ` / ${formatCurrency(c.budget, currency)}` : ''}
                  </span>
                </div>
                <BudgetBar amount={c.amount} budget={c.budget} color={c.category.color} />
              </div>
            ))}
        </div>

        <h3 className="mt-6 mb-2 text-sm font-medium text-neutral-400">Movimientos</h3>
        <div className="space-y-2">
          {items.length === 0 && (
            <p className="py-8 text-center text-sm text-neutral-500">
              Todavía no hay gastos este mes.
            </p>
          )}
          {items.map((entry) => {
            const { kind, item } = entry
            const category = data.categories.find((c) => c.id === item.categoryId)
            return (
              <button
                key={item.id}
                onClick={() => openEdit(entry)}
                className="flex w-full items-center justify-between rounded-xl bg-neutral-900 px-4 py-3 text-left active:bg-neutral-800"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: category?.color }}
                  />
                  <div>
                    <div className="text-neutral-100">
                      {item.note || category?.name || 'Gasto'}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {category?.name}
                      {kind === 'recurring' ? ' · recurrente' : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-neutral-100">
                    {formatCurrency(item.amount, currency)}
                  </span>
                  <span
                    role="button"
                    aria-label="Eliminar"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (kind === 'one-time') deleteExpense(item.id)
                      else deleteRecurring(item.id)
                    }}
                    className="text-neutral-500"
                  >
                    ✕
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={openNew}
        aria-label="Añadir gasto"
        className="fixed bottom-24 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-2xl text-white shadow-lg active:bg-sky-600"
      >
        +
      </button>

      {showForm && (
        <ExpenseForm
          monthKey={monthKey}
          editingExpense={editingExpense}
          editingRecurring={editingRecurring}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}
