export interface Category {
  id: string
  name: string
  color: string
  monthlyBudget: number | null
}

export interface Expense {
  id: string
  categoryId: string
  amount: number
  date: string // YYYY-MM-DD
  note: string
  paid: boolean
  plannedExpenseId: string | null
}

export interface PlannedExpense {
  id: string
  categoryId: string
  name: string
  amount: number // target amount for the month
  startMonth: string // YYYY-MM
  endMonth: string | null // null = every month from startMonth onward
}

export interface RecurringExpense {
  id: string
  categoryId: string
  amount: number
  note: string
  startMonth: string // YYYY-MM, first month it applies
  endMonth: string | null // YYYY-MM, last month it applies (inclusive), null = ongoing
  paidMonths: string[] // YYYY-MM keys the bank has already charged
}

export interface SavingsEntry {
  id: string
  amount: number // positive = ingreso, negative = retiro
  date: string // YYYY-MM-DD
  note: string
}

export interface Income {
  id: string
  amount: number
  date: string // YYYY-MM-DD
  note: string
  type: 'salary' | 'extra'
}

export interface Settings {
  currency: string
}

export interface AppData {
  categories: Category[]
  expenses: Expense[]
  recurring: RecurringExpense[]
  planned: PlannedExpense[]
  savings: SavingsEntry[]
  income: Income[]
  settings: Settings
}
