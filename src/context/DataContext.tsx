import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import type {
  AppData,
  Category,
  Expense,
  Income,
  PlannedExpense,
  RecurringExpense,
  SavingsEntry,
  Settings,
} from '../types'
import { loadData, saveData } from '../lib/storage'
import { makeId } from '../lib/id'
import { CATEGORY_COLORS } from '../lib/defaults'

export interface DataContextValue {
  data: AppData
  loading: boolean
  addExpense: (expense: Omit<Expense, 'id'>) => void
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id'>>) => void
  deleteExpense: (id: string) => void
  toggleExpensePaid: (id: string) => void
  addRecurring: (recurring: Omit<RecurringExpense, 'id'>) => void
  updateRecurring: (id: string, patch: Partial<Omit<RecurringExpense, 'id'>>) => void
  deleteRecurring: (id: string) => void
  toggleRecurringPaid: (id: string, monthKey: string) => void
  addPlanned: (planned: Omit<PlannedExpense, 'id'>) => void
  updatePlanned: (id: string, patch: Partial<Omit<PlannedExpense, 'id'>>) => void
  deletePlanned: (id: string) => void
  addSaving: (saving: Omit<SavingsEntry, 'id'>) => void
  updateSaving: (id: string, patch: Partial<Omit<SavingsEntry, 'id'>>) => void
  deleteSaving: (id: string) => void
  addIncome: (income: Omit<Income, 'id'>) => void
  updateIncome: (id: string, patch: Partial<Omit<Income, 'id'>>) => void
  deleteIncome: (id: string) => void
  addCategory: (name: string) => void
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void
  deleteCategory: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  replaceData: (data: AppData) => void
}

export const DataContext = createContext<DataContextValue | null>(null)

type Actions = Omit<DataContextValue, 'data' | 'loading'>

export function useDataActions(setData: Dispatch<SetStateAction<AppData>>): Actions {
  return useMemo<Actions>(() => ({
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

    addPlanned: (planned) =>
      setData((d) => ({ ...d, planned: [...d.planned, { ...planned, id: makeId() }] })),
    updatePlanned: (id, patch) =>
      setData((d) => ({
        ...d,
        planned: d.planned.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    deletePlanned: (id) =>
      setData((d) => ({
        ...d,
        planned: d.planned.filter((p) => p.id !== id),
        expenses: d.expenses.map((e) =>
          e.plannedExpenseId === id ? { ...e, plannedExpenseId: null } : e,
        ),
      })),

    addSaving: (saving) =>
      setData((d) => ({ ...d, savings: [...d.savings, { ...saving, id: makeId() }] })),
    updateSaving: (id, patch) =>
      setData((d) => ({
        ...d,
        savings: d.savings.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    deleteSaving: (id) =>
      setData((d) => ({ ...d, savings: d.savings.filter((s) => s.id !== id) })),

    addIncome: (income) =>
      setData((d) => ({ ...d, income: [...d.income, { ...income, id: makeId() }] })),
    updateIncome: (id, patch) =>
      setData((d) => ({
        ...d,
        income: d.income.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      })),
    deleteIncome: (id) =>
      setData((d) => ({ ...d, income: d.income.filter((i) => i.id !== id) })),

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
        planned: d.planned.filter((p) => p.categoryId !== id),
      })),

    updateSettings: (patch) =>
      setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),

    replaceData: (next) => setData(next),
  }), [setData])
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const actions = useDataActions(setData)
  const value = useMemo<DataContextValue>(
    () => ({ data, loading: false, ...actions }),
    [data, actions],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
