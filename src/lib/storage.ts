import type { AppData } from '../types'
import { defaultData } from './defaults'

const STORAGE_KEY = 'expense-planner:data:v1'

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData()
    const parsed = JSON.parse(raw) as AppData
    if (!parsed.categories || !parsed.expenses || !parsed.recurring) return defaultData()
    if (!parsed.settings) parsed.settings = { currency: 'EUR' }
    if (!parsed.planned) parsed.planned = []
    if (!parsed.savings) parsed.savings = []
    if (!parsed.income) parsed.income = []
    parsed.expenses.forEach((e) => {
      if (e.paid === undefined) e.paid = false
      if (e.plannedExpenseId === undefined) e.plannedExpenseId = null
    })
    parsed.recurring.forEach((r) => {
      if (r.paidMonths === undefined) r.paidMonths = []
    })
    return parsed
  } catch {
    return defaultData()
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
