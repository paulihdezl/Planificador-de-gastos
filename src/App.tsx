import { useState } from 'react'
import { DataProvider } from './context/DataContext'
import { MonthlyView } from './views/MonthlyView'
import { YearlyView } from './views/YearlyView'
import { CategoriesView } from './views/CategoriesView'
import { currentMonthKey, currentYear, yearOf } from './lib/dates'

type Tab = 'monthly' | 'yearly' | 'categories'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'monthly', label: 'Mes', icon: '📅' },
  { id: 'yearly', label: 'Año', icon: '📊' },
  { id: 'categories', label: 'Categorías', icon: '🏷️' },
]

function AppShell() {
  const [tab, setTab] = useState<Tab>('monthly')
  const [monthKey, setMonthKey] = useState(currentMonthKey())
  const [year, setYear] = useState(currentYear())

  function selectMonth(mk: string) {
    setMonthKey(mk)
    setYear(yearOf(mk))
    setTab('monthly')
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50">
      <header className="sticky top-0 z-10 bg-neutral-950/95 px-4 py-3 backdrop-blur">
        <h1 className="text-base font-semibold text-neutral-200">Planificador de Gastos</h1>
      </header>

      <main>
        {tab === 'monthly' && <MonthlyView monthKey={monthKey} onMonthChange={setMonthKey} />}
        {tab === 'yearly' && (
          <YearlyView year={year} onYearChange={setYear} onSelectMonth={selectMonth} />
        )}
        {tab === 'categories' && <CategoriesView />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex border-t border-neutral-800 bg-neutral-950 pb-[env(safe-area-inset-bottom)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
              tab === t.id ? 'text-sky-400' : 'text-neutral-500'
            }`}
          >
            <span className="text-lg leading-none">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  )
}
