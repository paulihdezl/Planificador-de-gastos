import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { CategoryAmount } from '../lib/calc'
import { formatCurrency } from '../lib/calc'
import { ChartTooltip } from './ChartTooltip'

export function CategoryDonut({
  byCategory,
  total,
  currency,
}: {
  byCategory: CategoryAmount[]
  total: number
  currency: string
}) {
  const data = byCategory
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((c) => ({
      name: c.category.name,
      amount: c.amount,
      color: c.category.color,
    }))

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl bg-card">
        <p className="text-sm text-ink-muted">Añade gastos para ver el reparto.</p>
      </div>
    )
  }

  return (
    <div className="relative rounded-2xl bg-card p-2" style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip content={(props) => <ChartTooltip {...props} currency={currency} formatCurrency={formatCurrency} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs text-ink-muted">Total</span>
        <span className="text-lg font-bold text-ink">{formatCurrency(total, currency)}</span>
      </div>
    </div>
  )
}
