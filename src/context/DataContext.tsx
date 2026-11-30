import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppData, Category, Expense, RecurringExpense, Settings } from '../types'
import { loadData, saveData } from '../lib/storage'
import { makeId } from '../lib/id'
import { CATEGORY_COLORS } from '../lib/defaults'

interface DataContextValue {
  data: AppData
  addExpense: (expense: Omit<Expense, 'id'>) => void
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id'>>) => void
  deleteExpense: (id: string) => void
  toggleExpensePaid: (id: string) => void
  addRecurring: (recurring: Omit<RecurringExpense, 'id'>) => void
  updateRecurring: (id: string, patch: Partial<Omit<RecurringExpense, 'id'>>) => void
  deleteRecurring: (id: string) => void
  toggleRecurringPaid: (id: string, monthKey: string) => void
  addCategory: (name: string) => void
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void
  deleteCategory: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  replaceData: (data: AppData) => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const value = useMemo<DataContextValue>(() => ({
    data,
    addExpense: (expense) =>
      setData((d) => ({ ...d, expenses: [...d.expenses, { ...expense, id: makeId() }] })),
    updateExpense: (id, patch) =>
      setData((d) => ({
        ...d,
        expenses: d.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      })),
    deleteExpense: (id) =>
      setData((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== id) })),
    toggleExpensePaid: (id) =>
      setData((d) => ({
        ...d,
        expenses: d.expenses.map((e) => (e.id === id ? { ...e, paid: !e.paid } : e)),
      })),

    addRecurring: (recurring) =>
      setData((d) => ({ ...d, recurring: [...d.recurring, { ...recurring, id: makeId() }] })),
    updateRecurring: (id, patch) =>
      setData((d) => ({
        ...d,
        recurring: d.recurring.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      })),
    deleteRecurring: (id) =>
      setData((d) => ({ ...d, recurring: d.recurring.filter((r) => r.id !== id) })),
    toggleRecurringPaid: (id, monthKey) =>
      setData((d) => ({
        ...d,
        recurring: d.recurring.map((r) => {
          if (r.id !== id) return r
          const paidMonths = r.paidMonths.includes(monthKey)
            ? r.paidMonths.filter((m) => m !== monthKey)
            : [...r.paidMonths, monthKey]
          return { ...r, paidMonths }
        }),
      })),

    addCategory: (name) =>
      setData((d) => ({
        ...d,
        categories: [
          ...d.categories,
          {
            id: makeId(),
            name,
            color: CATEGORY_COLORS[d.categories.length % CATEGORY_COLORS.length],
            monthlyBudget: null,
          },
        ],
      })),
    updateCategory: (id, patch) =>
      setData((d) => ({
        ...d,
        categories: d.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteCategory: (id) =>
      setData((d) => ({
        ...d,
        categories: d.categories.filter((c) => c.id !== id),
        expenses: d.expenses.filter((e) => e.categoryId !== id),
        recurring: d.recurring.filter((r) => r.categoryId !== id),
      })),

    updateSettings: (patch) =>
      setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),

    replaceData: (next) => setData(next),
  }), [data])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
