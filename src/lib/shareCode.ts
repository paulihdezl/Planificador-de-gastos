// Unambiguous alphabet: no 0/O, 1/I/l confusion.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateShareCode(length = 8): string {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return code
}

export function normalizeShareCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function shareLinkFor(code: string): string {
  const base = `${window.location.origin}${import.meta.env.BASE_URL}`
  return `${base}?shared=${code}`
}

const STORAGE_KEY = 'expense-planner:shared-code'

export function getJoinedShareCode(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setJoinedShareCode(code: string | null): void {
  if (code) localStorage.setItem(STORAGE_KEY, code)
  else localStorage.removeItem(STORAGE_KEY)
}
