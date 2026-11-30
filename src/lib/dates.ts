const MONTH_LABELS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

export function todayDateKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function currentMonthKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
}

export function currentYear(): number {
  return new Date().getFullYear()
}

export function monthKeyOf(dateKey: string): string {
  return dateKey.slice(0, 7)
}

export function yearOf(monthKey: string): number {
  return Number(monthKey.slice(0, 4))
}

export function monthOfYear(monthKey: string): number {
  return Number(monthKey.slice(5, 7))
}

export function monthKeyFor(year: number, month1to12: number): string {
  return `${year}-${pad2(month1to12)}`
}

export function monthLabel(monthKey: string, withYear = true): string {
  const m = monthOfYear(monthKey) - 1
  const name = MONTH_LABELS[m] ?? monthKey
  return withYear ? `${name} ${yearOf(monthKey)}` : name
}

export function monthShortLabel(monthKey: string): string {
  return monthLabel(monthKey, false).slice(0, 3)
}

export function shiftMonth(monthKey: string, delta: number): string {
  const y = yearOf(monthKey)
  const m = monthOfYear(monthKey) - 1 + delta
  const d = new Date(y, m, 1)
  return monthKeyFor(d.getFullYear(), d.getMonth() + 1)
}

export function monthsOfYear(year: number): string[] {
  return Array.from({ length: 12 }, (_, i) => monthKeyFor(year, i + 1))
}

export function compareMonthKey(a: string, b: string): number {
  return a.localeCompare(b)
}
