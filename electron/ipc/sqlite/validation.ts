import {
  FORBIDDEN_DB_NAME_RE,
  RESERVED_DB_NAME_RE
} from '../schema/types'

const PATH_SEP_RE = /[/\\]/
const ONLY_DOTS_RE = /^.+$/
const MAX_NAME_BYTES = 200

const TABLE_NAME_CONTROL_RE = /[\u0000-\u001f\u007f]/
const MAX_TABLE_NAME_BYTES = 120

export function assertValidDbName(name: string): string {
  if (typeof name !== 'string') {
    throw new Error('El nombre de la base de datos debe ser texto.')
  }
  const trimmed = name.trim().normalize('NFC')
  if (!trimmed) {
    throw new Error('El nombre de la base de datos no puede estar vacio.')
  }
  if (Buffer.byteLength(trimmed, 'utf8') > MAX_NAME_BYTES) {
    throw new Error(
      'El nombre de la base de datos es demasiado largo. Use ' +
        MAX_NAME_BYTES +
        ' bytes o menos.'
    )
  }
  if (FORBIDDEN_DB_NAME_RE.test(trimmed)) {
    throw new Error(
      'El nombre contiene caracteres no permitidos por el sistema de archivos.'
    )
  }
  if (PATH_SEP_RE.test(trimmed)) {
    throw new Error(
      'El nombre no puede contener separadores de ruta.'
    )
  }
  if (ONLY_DOTS_RE.test(trimmed)) {
    throw new Error('El nombre de la base de datos no es valido.')
  }
  if (trimmed.endsWith('.') || trimmed.endsWith(' ')) {
    throw new Error(
      'El nombre no puede terminar con punto ni espacio.'
    )
  }
  const firstDot = trimmed.indexOf('.')
  const stem = firstDot === -1 ? trimmed : trimmed.slice(0, firstDot)
  if (RESERVED_DB_NAME_RE.test(stem)) {
    throw new Error('El nombre esta reservado por el sistema operativo.')
  }
  return trimmed
}

export function assertValidTableName(name: string): string {
  if (typeof name !== 'string') {
    throw new Error('El nombre de la tabla debe ser texto.')
  }
  const trimmed = name.trim().normalize('NFC')
  if (!trimmed) {
    throw new Error('El nombre de la tabla no puede estar vacio.')
  }
  if (Buffer.byteLength(trimmed, 'utf8') > MAX_TABLE_NAME_BYTES) {
    throw new Error(
      'El nombre de la tabla es demasiado largo. Use ' +
        MAX_TABLE_NAME_BYTES +
        ' bytes o menos.'
    )
  }
  if (TABLE_NAME_CONTROL_RE.test(trimmed)) {
    throw new Error(
      'El nombre de la tabla contiene caracteres de control no permitidos.'
    )
  }
  return trimmed
}

export function dbFileName(name: string): string {
  const safe = assertValidDbName(name)
  const lower = safe.toLowerCase()
  if (lower.endsWith('.sqlite') || lower.endsWith('.db')) {
    return safe
  }
  return safe + '.sqlite'
}

export function validateValue(
  value: unknown,
  declaredType: string
): { ok: boolean; error?: string; stored?: unknown } {
  if (declaredType === 'LIBRE') {
    return { ok: true, stored: value }
  }
  if (value === null || value === undefined || value === '') {
    return { ok: true, stored: null }
  }
  if (declaredType === 'INTEGER') {
    const str = String(value).trim()
    if (!/^-?\d+$/.test(str)) {
      return { ok: false, error: 'Se esperaba un numero entero.' }
    }
    return { ok: true, stored: parseInt(str, 10) }
  }
  if (declaredType === 'REAL') {
    const str = String(value).trim()
    if (!/^-?\d+(.\d+)?$/.test(str)) {
      return { ok: false, error: 'Se esperaba un numero flotante.' }
    }
    return { ok: true, stored: parseFloat(str) }
  }
  if (declaredType === 'TEXT') {
    return { ok: true, stored: String(value) }
  }
  if (declaredType === 'BOOLEAN') {
    const v = String(value).trim().toLowerCase()
    if (v === 'true' || v === '1' || v === 'verdadero') {
      return { ok: true, stored: 1 }
    }
    if (v === 'false' || v === '0' || v === 'falso') {
      return { ok: true, stored: 0 }
    }
    return { ok: false, error: 'Se esperaba true o false.' }
  }
  return { ok: false, error: 'Tipo no reconocido.' }
}
