import type { TooltipContentProps } from 'recharts'
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent'

export function ChartTooltip({
  active,
  payload,
  label,
  currency,
  formatCurrency,
}: TooltipContentProps<ValueType, NameType> & {
  currency: string
  formatCurrency: (amount: number, currency: string) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm shadow-lg">
      <div className="mb-1 text-neutral-300">{label}</div>
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2 text-neutral-50">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: (p.payload as { color?: string })?.color ?? (p.color as string) }}
          />
          {formatCurrency(Number(p.value), currency)}
        </div>
      ))}
    </div>
  )
}
