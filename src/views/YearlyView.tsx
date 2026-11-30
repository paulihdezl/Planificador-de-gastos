import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useData } from '../context/DataContext'
import { yearSummary, formatCurrency } from '../lib/calc'
import { monthShortLabel } from '../lib/dates'
import { YearSwitcher } from '../components/YearSwitcher'
import { ChartTooltip } from '../components/ChartTooltip'

const SERIES_BLUE = '#338ced'
const GRID_LINE = '#303030'
const AXIS_INK = '#9c9c9c'

export function YearlyView({
  year,
  onYearChange,
  onSelectMonth,
}: {
  year: number
  onYearChange: (y: number) => void
  onSelectMonth: (monthKey: string) => void
}) {
  const { data } = useData()
  const currency = data.settings.currency
  const summary = useMemo(() => yearSummary(data, year), [data, year])

  const monthlyData = summary.months.map((m) => ({
    monthKey: m.monthKey,
    label: monthShortLabel(m.monthKey),
    total: m.total,
    color: SERIES_BLUE,
  }))

  const avgBudget = summary.budgetTotal > 0 ? summary.budgetTotal / 12 : 0

  const categoryData = summary.byCategory
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((c) => ({
      name: c.category.name,
      amount: c.amount,
      color: c.category.color,
    }))

  const over = summary.budgetTotal > 0 && summary.total > summary.budgetTotal

  return (
    <div className="px-4 pt-4 pb-10">
      <YearSwitcher year={year} onChange={onYearChange} />

      <div className="mt-4 rounded-2xl bg-neutral-900 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-neutral-400">Total del año</span>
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

      <h3 className="mt-6 mb-2 text-sm font-medium text-neutral-400">Gasto por mes</h3>
      <div className="rounded-2xl bg-neutral-900 p-2" style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={monthlyData}
            margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
            onClick={(state) => {
              const index = state?.activeTooltipIndex
              if (typeof index === 'number') onSelectMonth(monthlyData[index].monthKey)
            }}
          >
            <XAxis
              dataKey="label"
              tick={{ fill: AXIS_INK, fontSize: 11 }}
              axisLine={{ stroke: GRID_LINE }}
              tickLine={false}
            />
            <YAxis hide />
            {avgBudget > 0 && (
              <ReferenceLine y={avgBudget} stroke="#666666" strokeDasharray="4 4" />
            )}
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.06)' }}
              content={(props) => <ChartTooltip {...props} currency={currency} formatCurrency={formatCurrency} />}
            />
            <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={28}>
              {monthlyData.map((m) => (
                <Cell key={m.monthKey} fill={m.color} cursor="pointer" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h3 className="mt-6 mb-2 text-sm font-medium text-neutral-400">Gasto por categoría</h3>
      {categoryData.length === 0 ? (
        <p className="py-6 text-center text-sm text-neutral-500">
          Todavía no hay gastos este año.
        </p>
      ) : (
        <div
          className="rounded-2xl bg-neutral-900 p-2"
          style={{ height: Math.max(120, categoryData.length * 38) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fill: '#efefef', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                content={(props) => <ChartTooltip {...props} currency={currency} formatCurrency={formatCurrency} />}
              />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={18}>
                {categoryData.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
