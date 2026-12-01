import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { monthSummary, formatCurrency } from '../lib/calc'
import { MonthSwitcher } from '../components/MonthSwitcher'
import { BudgetBar } from '../components/BudgetBar'
import { ExpenseForm } from '../components/ExpenseForm'
import { PaidToggle } from '../components/PaidToggle'
import { PlannedExpenseForm } from '../components/PlannedExpenseForm'
import { PlannedExpenseCard } from '../components/PlannedExpenseCard'
import { CategoryDonut } from '../components/CategoryDonut'
import { IncomeForm } from '../components/IncomeForm'
import type { Expense, Income, PlannedExpense, RecurringExpense } from '../types'

export function MonthlyView({
  monthKey,
  onMonthChange,
}: {
  monthKey: string
  onMonthChange: (m: string) => void
}) {
  const { data, deleteExpense, deleteRecurring, deleteIncome, toggleExpensePaid, toggleRecurringPaid } =
    useData()
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>()
  const [editingRecurring, setEditingRecurring] = useState<RecurringExpense | undefined>()
  const [payingPlanned, setPayingPlanned] = useState<PlannedExpense | undefined>()
  const [showPlannedForm, setShowPlannedForm] = useState(false)
  const [editingPlanned, setEditingPlanned] = useState<PlannedExpense | undefined>()
  const [showIncomeForm, setShowIncomeForm] = useState(false)
  const [editingIncome, setEditingIncome] = useState<Income | undefined>()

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
    setPayingPlanned(undefined)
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
    setPayingPlanned(undefined)
    setShowForm(true)
  }

  function openNewPlanned() {
    setEditingPlanned(undefined)
    setShowPlannedForm(true)
  }

  function openEditPlanned(p: PlannedExpense) {
    setEditingPlanned(p)
    setShowPlannedForm(true)
  }

  function openPayPlanned(p: PlannedExpense) {
    setEditingExpense(undefined)
    setEditingRecurring(undefined)
    setPayingPlanned(p)
    setShowForm(true)
  }

  function openNewIncome() {
    setEditingIncome(undefined)
    setShowIncomeForm(true)
  }

  function openEditIncome(i: Income) {
    setEditingIncome(i)
    setShowIncomeForm(true)
  }

  function isPaid(entry: typeof items[number]): boolean {
    return entry.kind === 'one-time'
      ? entry.item.paid
      : entry.item.paidMonths.includes(monthKey)
  }

  function togglePaid(entry: typeof items[number]) {
    if (entry.kind === 'one-time') toggleExpensePaid(entry.item.id)
    else toggleRecurringPaid(entry.item.id, monthKey)
  }

  const over = summary.budgetTotal > 0 && summary.total > summary.budgetTotal

  return (
    <div className="pb-24">
      <div className="px-4 pt-4">
        <MonthSwitcher monthKey={monthKey} onChange={onMonthChange} />

        <div className="mt-4 rounded-2xl bg-card p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-ink-muted">Total del mes</span>
            {summary.budgetTotal > 0 && (
              <span className={`text-sm ${over ? 'text-danger' : 'text-ink-muted'}`}>
                presupuesto {formatCurrency(summary.budgetTotal, currency)}
              </span>
            )}
          </div>
          <div className={`mt-1 text-3xl font-bold ${over ? 'text-danger' : 'text-ink'}`}>
            {formatCurrency(summary.total, currency)}
          </div>
          {summary.incomeTotal > 0 && (
            <div className={`mt-1 text-sm ${summary.balance < 0 ? 'text-danger' : 'text-good'}`}>
              Balance: {summary.balance >= 0 ? '+' : ''}
              {formatCurrency(summary.balance, currency)}
            </div>
          )}
        </div>

        <div className="mt-4 mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-ink-muted">Ingresos</h3>
          <button type="button" onClick={openNewIncome} className="text-sm font-medium text-accent">
            + Nuevo
          </button>
        </div>
        {summary.income.length === 0 ? (
          <p className="pb-2 text-sm text-ink-muted">
            Registra tu nómina o ingresos extra de este mes.
          </p>
        ) : (
          <div className="space-y-2">
            <div className="rounded-xl bg-card px-4 py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink-muted">Total ingresado</span>
                <span className="text-lg font-bold text-good">
                  {formatCurrency(summary.incomeTotal, currency)}
                </span>
              </div>
            </div>
            {[...summary.income]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((i) => (
                <div
                  key={i.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openEditIncome(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') openEditIncome(i)
                  }}
                  className="flex w-full items-center justify-between rounded-xl bg-card px-4 py-3 text-left active:bg-card-hover"
                >
                  <div>
                    <div className="text-ink">
                      {i.note || (i.type === 'salary' ? 'Nómina' : 'Ingreso extra')}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {i.type === 'salary' ? 'Nómina' : 'Extra'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-good">
                      +{formatCurrency(i.amount, currency)}
                    </span>
                    <span
                      role="button"
                      aria-label="Eliminar"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteIncome(i.id)
                      }}
                      className="px-1 text-ink-muted"
                    >
                      ✕
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}

        <div className="mt-6">
          <CategoryDonut byCategory={summary.byCategory} total={summary.total} currency={currency} />
        </div>

        <div className="mt-4 space-y-3">
          {summary.byCategory
            .filter((c) => c.amount > 0 || c.budget)
            .map((c) => {
              const remaining = c.budget !== null ? c.budget - c.amount : null
              return (
                <div key={c.category.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: c.category.color }}
                      />
                      {c.category.name}
                    </span>
                    <span className="text-ink-muted">
                      {formatCurrency(c.amount, currency)}
                      {c.budget ? ` / ${formatCurrency(c.budget, currency)}` : ''}
                    </span>
                  </div>
                  <BudgetBar amount={c.amount} budget={c.budget} color={c.category.color} />
                  {remaining !== null && (
                    <div className={`mt-1 text-xs ${remaining < 0 ? 'text-danger' : 'text-ink-muted'}`}>
                      {remaining < 0
                        ? `Superado por ${formatCurrency(-remaining, currency)}`
                        : `Quedan ${formatCurrency(remaining, currency)}`}
                    </div>
                  )}
                </div>
              )
            })}
        </div>

        <div className="mt-6 mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-ink-muted">Gastos planificados</h3>
          <button type="button" onClick={openNewPlanned} className="text-sm font-medium text-accent">
            + Nuevo
          </button>
        </div>
        {summary.planned.length === 0 ? (
          <p className="pb-2 text-sm text-ink-muted">
            Define un objetivo (ej. Gasolina 150 €) y registra tus pagos poco a poco.
          </p>
        ) : (
          <div className="space-y-3">
            {summary.planned.map((p) => (
              <PlannedExpenseCard
                key={p.planned.id}
                summary={p}
                category={data.categories.find((c) => c.id === p.planned.categoryId)}
                currency={currency}
                onEdit={() => openEditPlanned(p.planned)}
                onAddPayment={() => openPayPlanned(p.planned)}
              />
            ))}
          </div>
        )}

        <h3 className="mt-6 mb-2 text-sm font-medium text-ink-muted">Movimientos</h3>
        <div className="space-y-2">
          {items.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-muted">
              Todavía no hay gastos este mes.
            </p>
          )}
          {items.map((entry) => {
            const { kind, item } = entry
            const category = data.categories.find((c) => c.id === item.categoryId)
            const paid = isPaid(entry)
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openEdit(entry)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openEdit(entry)
                }}
                className="flex w-full items-center justify-between rounded-xl bg-card px-4 py-3 text-left active:bg-card-hover"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: category?.color }}
                  />
                  <div>
                    <div className="text-ink">{item.note || category?.name || 'Gasto'}</div>
                    <div className="text-xs text-ink-muted">
                      {category?.name}
                      {kind === 'recurring' ? ' · recurrente' : ''}
                      {kind === 'one-time' && item.plannedExpenseId
                        ? ` · ${data.planned.find((p) => p.id === item.plannedExpenseId)?.name ?? 'plan'}`
                        : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink">
                    {formatCurrency(item.amount, currency)}
                  </span>
                  <PaidToggle
                    paid={paid}
                    onToggle={(e) => {
                      e.stopPropagation()
                      togglePaid(entry)
                    }}
                  />
                  <span
                    role="button"
                    aria-label="Eliminar"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (kind === 'one-time') deleteExpense(item.id)
                      else deleteRecurring(item.id)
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
      </div>

      <button
        type="button"
        onClick={openNew}
        aria-label="Añadir gasto"
        className="fixed bottom-24 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-accent-ink shadow-lg active:bg-accent-hover"
      >
        +
      </button>

      {showForm && (
        <ExpenseForm
          monthKey={monthKey}
          editingExpense={editingExpense}
          editingRecurring={editingRecurring}
          forPlanned={payingPlanned}
          onClose={() => setShowForm(false)}
        />
      )}

      {showPlannedForm && (
        <PlannedExpenseForm
          monthKey={monthKey}
          editing={editingPlanned}
          onClose={() => setShowPlannedForm(false)}
        />
      )}

      {showIncomeForm && (
        <IncomeForm
          monthKey={monthKey}
          editing={editingIncome}
          onClose={() => setShowIncomeForm(false)}
        />
      )}
    </div>
  )
}
