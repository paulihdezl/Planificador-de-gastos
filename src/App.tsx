import { useState } from 'react'
import { DataProvider } from './context/DataContext'
import { MonthlyView } from './views/MonthlyView'
import { YearlyView } from './views/YearlyView'
import { SavingsView } from './views/SavingsView'
import { SharedView } from './views/SharedView'
import { CategoriesView } from './views/CategoriesView'
import { currentMonthKey, currentYear, yearOf } from './lib/dates'

type Tab = 'monthly' | 'yearly' | 'savings' | 'shared' | 'categories'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'monthly', label: 'Mes', icon: '📅' },
  { id: 'yearly', label: 'Año', icon: '📊' },
  { id: 'savings', label: 'Ahorro', icon: '💰' },
  { id: 'shared', label: 'Compartido', icon: '👥' },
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
    <div className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-10 bg-surface/95 px-4 py-3 backdrop-blur">
        <h1 className="text-base font-semibold text-ink">Planificador de Gastos</h1>
      </header>

      <main>
        {tab === 'monthly' && <MonthlyView monthKey={monthKey} onMonthChange={setMonthKey} />}
        {tab === 'yearly' && (
          <YearlyView year={year} onYearChange={setYear} onSelectMonth={selectMonth} />
        )}
        {tab === 'savings' && <SavingsView />}
        {tab === 'shared' && <SharedView />}
        {tab === 'categories' && <CategoriesView />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] leading-tight ${
              tab === t.id ? 'text-accent' : 'text-ink-muted'
            }`}
          >
            <span className="text-base leading-none">{t.icon}</span>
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
