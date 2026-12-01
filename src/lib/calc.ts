import type { AppData, Category, Expense, Income, PlannedExpense, RecurringExpense } from '../types'
import { compareMonthKey, monthKeyOf, monthsOfYear } from './dates'

export interface CategoryAmount {
  category: Category
  amount: number
  budget: number | null
}

export interface PlannedSummary {
  planned: PlannedExpense
  spent: number
  remaining: number
}

export interface MonthSummary {
  monthKey: string
  total: number
  budgetTotal: number
  byCategory: CategoryAmount[]
  oneTime: Expense[]
  recurring: RecurringExpense[]
  planned: PlannedSummary[]
  income: Income[]
  incomeTotal: number
  balance: number
}

function recurringActiveInMonth(r: RecurringExpense, monthKey: string): boolean {
  if (compareMonthKey(r.startMonth, monthKey) > 0) return false
  if (r.endMonth && compareMonthKey(r.endMonth, monthKey) < 0) return false
  return true
}

function plannedActiveInMonth(p: PlannedExpense, monthKey: string): boolean {
  if (compareMonthKey(p.startMonth, monthKey) > 0) return false
  if (p.endMonth && compareMonthKey(p.endMonth, monthKey) < 0) return false
  return true
}

export function monthSummary(data: AppData, monthKey: string): MonthSummary {
  const oneTime = data.expenses.filter((e) => monthKeyOf(e.date) === monthKey)
  const recurring = data.recurring.filter((r) => recurringActiveInMonth(r, monthKey))
  const planned = data.planned
    .filter((p) => plannedActiveInMonth(p, monthKey))
    .map((p) => {
      const spent = oneTime
        .filter((e) => e.plannedExpenseId === p.id)
        .reduce((acc, e) => acc + e.amount, 0)
      return { planned: p, spent, remaining: p.amount - spent }
    })

  const byCategory: CategoryAmount[] = data.categories.map((category) => {
    const oneTimeSum = oneTime
      .filter((e) => e.categoryId === category.id)
      .reduce((acc, e) => acc + e.amount, 0)
    const recurringSum = recurring
      .filter((r) => r.categoryId === category.id)
      .reduce((acc, r) => acc + r.amount, 0)
    return { category, amount: oneTimeSum + recurringSum, budget: category.monthlyBudget }
  })

  const total = byCategory.reduce((acc, c) => acc + c.amount, 0)
  const budgetTotal = byCategory.reduce((acc, c) => acc + (c.budget ?? 0), 0)

  const income = data.income.filter((i) => monthKeyOf(i.date) === monthKey)
  const incomeTotal = income.reduce((acc, i) => acc + i.amount, 0)
  const balance = incomeTotal - total

  return {
    monthKey,
    total,
    budgetTotal,
    byCategory,
    oneTime,
    recurring,
    planned,
    income,
    incomeTotal,
    balance,
  }
}

export interface YearSummary {
  year: number
  months: MonthSummary[]
  total: number
  budgetTotal: number
  byCategory: CategoryAmount[]
  incomeTotal: number
  balance: number
}

export function yearSummary(data: AppData, year: number): YearSummary {
  const months = monthsOfYear(year).map((mk) => monthSummary(data, mk))
  const total = months.reduce((acc, m) => acc + m.total, 0)
  const budgetTotal = months.reduce((acc, m) => acc + m.budgetTotal, 0)
  const incomeTotal = months.reduce((acc, m) => acc + m.incomeTotal, 0)

  const byCategory: CategoryAmount[] = data.categories.map((category) => {
    const amount = months.reduce((acc, m) => {
      const found = m.byCategory.find((c) => c.category.id === category.id)
      return acc + (found?.amount ?? 0)
    }, 0)
    return { category, amount, budget: category.monthlyBudget }
  })

  return { year, months, total, budgetTotal, byCategory, incomeTotal, balance: incomeTotal - total }
}

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const SUPPORTED_CURRENCIES = ['EUR', 'USD', 'MXN', 'COP', 'ARS', 'CLP', 'PEN'] as const
