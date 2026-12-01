import type { AppData, Category } from '../types'
import { makeId } from './id'

// Pastel categorical palette, validated (dataviz skill) against the beige
// surface #F5EFE3 — fixed hue order, never cycled.
export const CATEGORY_COLORS = [
  '#4a90d9', // blue
  '#e8935a', // orange
  '#3fae93', // aqua
  '#cba934', // yellow
  '#d1689e', // magenta
  '#6caa52', // green
  '#8f6fd1', // violet
  '#d65c52', // red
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
    planned: [],
    savings: [],
    income: [],
    settings: { currency: 'EUR' },
  }
}
