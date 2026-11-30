import { useRef, useState } from 'react'
import { useData } from '../context/DataContext'
import { SUPPORTED_CURRENCIES } from '../lib/calc'
import type { AppData } from '../types'

export function CategoriesView() {
  const { data, addCategory, updateCategory, deleteCategory, updateSettings, replaceData } =
    useData()
  const [newName, setNewName] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState('')

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    addCategory(name)
    setNewName('')
  }

  function handleDelete(id: string, name: string) {
    const ok = window.confirm(
      `¿Eliminar "${name}"? También se eliminarán sus gastos registrados.`,
    )
    if (ok) deleteCategory(id)
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gastos-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImportFile(file: File) {
    setImportError('')
    file
      .text()
      .then((text) => {
        const parsed = JSON.parse(text) as AppData
        if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.expenses)) {
          throw new Error('Formato no válido')
        }
        const ok = window.confirm('Esto reemplazará todos tus datos actuales. ¿Continuar?')
        if (ok) replaceData(parsed)
      })
      .catch(() => setImportError('No se pudo leer el archivo. ¿Es un backup válido?'))
  }

  return (
    <div className="px-4 pt-4 pb-10">
      <h2 className="mb-3 text-lg font-semibold text-neutral-50">Categorías y presupuestos</h2>

      <div className="space-y-3">
        {data.categories.map((c) => (
          <div key={c.id} className="rounded-xl bg-neutral-900 p-3">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              <input
                value={c.name}
                onChange={(e) => updateCategory(c.id, { name: e.target.value })}
                className="flex-1 bg-transparent text-neutral-100 outline-none"
              />
              <button
                type="button"
                aria-label={`Eliminar ${c.name}`}
                onClick={() => handleDelete(c.id, c.name)}
                className="text-neutral-500"
              >
                ✕
              </button>
            </div>
            <label className="mt-2 flex items-center gap-2 text-sm text-neutral-400">
              Presupuesto mensual
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="sin límite"
                value={c.monthlyBudget ?? ''}
                onChange={(e) =>
                  updateCategory(c.id, {
                    monthlyBudget: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="ml-auto w-28 rounded-md bg-neutral-800 px-2 py-1 text-right text-neutral-100 outline-none"
              />
            </label>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nueva categoría"
          className="flex-1 rounded-lg bg-neutral-800 px-3 py-2 text-neutral-100 outline-none"
        />
        <button type="submit" className="rounded-lg bg-sky-500 px-4 py-2 font-medium text-white">
          Añadir
        </button>
      </form>

      <h2 className="mt-8 mb-3 text-lg font-semibold text-neutral-50">Moneda</h2>
      <select
        value={data.settings.currency}
        onChange={(e) => updateSettings({ currency: e.target.value })}
        className="w-full rounded-lg bg-neutral-800 px-3 py-2.5 text-neutral-100 outline-none"
      >
        {SUPPORTED_CURRENCIES.map((cur) => (
          <option key={cur} value={cur}>
            {cur}
          </option>
        ))}
      </select>

      <h2 className="mt-8 mb-3 text-lg font-semibold text-neutral-50">Copia de seguridad</h2>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleExport}
          className="flex-1 rounded-lg bg-neutral-800 py-2.5 text-neutral-100"
        >
          Exportar datos
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 rounded-lg bg-neutral-800 py-2.5 text-neutral-100"
        >
          Importar datos
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleImportFile(file)
            e.target.value = ''
          }}
        />
      </div>
      {importError && <p className="mt-2 text-sm text-red-400">{importError}</p>}
    </div>
  )
}
