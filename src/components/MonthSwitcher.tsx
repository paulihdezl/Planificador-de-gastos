import { monthLabel, shiftMonth } from '../lib/dates'

export function MonthSwitcher({
  monthKey,
  onChange,
}: {
  monthKey: string
  onChange: (next: string) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        aria-label="Mes anterior"
        onClick={() => onChange(shiftMonth(monthKey, -1))}
        className="h-9 w-9 rounded-full bg-card-hover text-ink active:bg-border"
      >
        ‹
      </button>
      <div className="text-lg font-semibold capitalize text-ink">
        {monthLabel(monthKey)}
      </div>
      <button
        type="button"
        aria-label="Mes siguiente"
        onClick={() => onChange(shiftMonth(monthKey, 1))}
        className="h-9 w-9 rounded-full bg-card-hover text-ink active:bg-border"
      >
        ›
      </button>
    </div>
  )
}
