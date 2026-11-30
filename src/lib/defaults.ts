import type { AppData, Category } from '../types'
import { makeId } from './id'

// Categorical palette (dataviz skill, dark-surface steps) — fixed hue order, never cycled.
export const CATEGORY_COLORS = [
  '#338ced', // blue
  '#e76624', // orange
  '#00a888', // aqua
  '#d28e05', // yellow
  '#e24d8b', // magenta
  '#0aac23', // green
  '#9887ef', // violet
  '#eb6263', // red
]

export function defaultCategories(): Category[] {
  const names = [
    'Vivienda',
    'Alimentación',
    'Transporte',
    'Ocio',
    'Salud',
    'Suscripciones',
    'Ahorro',
    'Otros',
  ]
  return names.map((name, i) => ({
    id: makeId(),
    name,
    color: CATEGORY_COLORS[i],
    monthlyBudget: null,
  }))
}

export function defaultData(): AppData {
  return {
    categories: defaultCategories(),
    expenses: [],
    recurring: [],
    settings: { currency: 'EUR' },
  }
}
