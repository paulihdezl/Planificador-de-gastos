export function PaidToggle({
  paid,
  onToggle,
}: {
  paid: boolean
  onToggle: (e: React.MouseEvent) => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paid}
      className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
        paid ? 'bg-good-bg text-good' : 'bg-pending-bg text-pending'
      }`}
    >
      <span aria-hidden="true">{paid ? '✓' : '⏳'}</span>
      {paid ? 'Pagado' : 'Pendiente'}
    </button>
  )
}
