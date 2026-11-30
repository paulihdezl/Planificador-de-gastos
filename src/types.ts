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
}

export interface RecurringExpense {
  id: string
  categoryId: string
  amount: number
  note: string
  startMonth: string // YYYY-MM, first month it applies
  endMonth: string | null // YYYY-MM, last month it applies (inclusive), null = ongoing
}

export interface Settings {
  currency: string
}

export interface AppData {
  categories: Category[]
  expenses: Expense[]
  recurring: RecurringExpense[]
  settings: Settings
}
