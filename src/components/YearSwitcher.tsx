export function YearSwitcher({
  year,
  onChange,
}: {
  year: number
  onChange: (next: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        aria-label="Año anterior"
        onClick={() => onChange(year - 1)}
        className="h-9 w-9 rounded-full bg-neutral-800 text-neutral-200 active:bg-neutral-700"
      >
        ‹
      </button>
      <div className="text-lg font-semibold text-neutral-50">{year}</div>
      <button
        type="button"
        aria-label="Año siguiente"
        onClick={() => onChange(year + 1)}
        className="h-9 w-9 rounded-full bg-neutral-800 text-neutral-200 active:bg-neutral-700"
      >
        ›
      </button>
    </div>
  )
}
