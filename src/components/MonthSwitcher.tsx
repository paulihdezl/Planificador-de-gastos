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
        className="h-9 w-9 rounded-full bg-neutral-800 text-neutral-200 active:bg-neutral-700"
      >
        ‹
      </button>
      <div className="text-lg font-semibold capitalize text-neutral-50">
        {monthLabel(monthKey)}
      </div>
      <button
        type="button"
        aria-label="Mes siguiente"
        onClick={() => onChange(shiftMonth(monthKey, 1))}
        className="h-9 w-9 rounded-full bg-neutral-800 text-neutral-200 active:bg-neutral-700"
      >
        ›
      </button>
    </div>
  )
}
