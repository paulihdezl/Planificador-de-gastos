import type { PlannedSummary } from '../lib/calc'
import { formatCurrency } from '../lib/calc'
import { BudgetBar } from './BudgetBar'
import type { Category } from '../types'

export function PlannedExpenseCard({
  summary,
  category,
  currency,
  onEdit,
  onAddPayment,
}: {
  summary: PlannedSummary
  category: Category | undefined
  currency: string
  onEdit: () => void
  onAddPayment: () => void
}) {
  const { planned, spent, remaining } = summary
  const over = remaining < 0

  return (
    <div className="rounded-xl bg-card px-4 py-3">
      <div
        role="button"
        tabIndex={0}
        onClick={onEdit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onEdit()
        }}
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-ink">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: category?.color }}
            />
            {planned.name}
          </span>
          <span className="text-ink-muted">
            {formatCurrency(spent, currency)} / {formatCurrency(planned.amount, currency)}
          </span>
        </div>
        <div className="mt-2">
          <BudgetBar amount={spent} budget={planned.amount} color={category?.color ?? '#999'} />
        </div>
        <div className={`mt-1 text-xs ${over ? 'text-danger' : 'text-ink-muted'}`}>
          {over
            ? `Superado por ${formatCurrency(-remaining, currency)}`
            : `Quedan ${formatCurrency(remaining, currency)}`}
        </div>
      </div>
      <button
        type="button"
        onClick={onAddPayment}
        className="mt-2 w-full rounded-lg bg-card-hover py-1.5 text-sm font-medium text-accent"
      >
        + Registrar pago
      </button>
    </div>
  )
}
