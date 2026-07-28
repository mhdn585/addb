import type { ColumnType } from '@/types/table'

interface ValidationResult {
  ok: boolean
  error?: string
}

export function clientValidate(value: string, type: ColumnType): ValidationResult {
  if (type === 'LIBRE') return { ok: true }
  if (value === '' || value === null || value === undefined) return { ok: true }

  if (type === 'INTEGER') {
    if (!/^-?\d+$/.test(value.trim())) return { ok: false, error: 'Debe ser un entero.' }
  } else if (type === 'REAL') {
    if (!/^-?\d+(\.\d+)?$/.test(value.trim())) return { ok: false, error: 'Debe ser un flotante.' }
  } else if (type === 'BOOLEAN') {
    const v = value.trim().toLowerCase()
    if (!['true', 'false', '1', '0', 'verdadero', 'falso'].includes(v)) {
      return { ok: false, error: 'Debe ser true o false.' }
    }
  }
  return { ok: true }
}

export function parseByType(val: string, type: ColumnType): string | number | null {
  if (val === '') return null
  if (type === 'INTEGER') return parseInt(val, 10)
  if (type === 'REAL') return parseFloat(val)
  if (type === 'BOOLEAN') {
    const v = val.trim().toLowerCase()
    return (v === 'true' || v === '1' || v === 'verdadero') ? 1 : 0
  }
  return val
}
