export function BudgetBar({
  amount,
  budget,
  color,
}: {
  amount: number
  budget: number | null
  color: string
}) {
  if (budget === null || budget <= 0) {
    return <div className="h-1.5 w-full rounded-full bg-card-hover" />
  }
  const pct = Math.min(100, (amount / budget) * 100)
  const over = amount > budget
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-card-hover">
      <div
        className="h-full rounded-full"
        style={{ width: `${pct}%`, backgroundColor: over ? 'var(--color-danger)' : color }}
      />
    </div>
  )
}
