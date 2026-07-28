import type { ColumnType } from '@/types/table'

export const COLUMN_TYPES: Record<ColumnType, string> = {
  INTEGER: 'Entero',
  REAL: 'Flotante',
  TEXT: 'Cadena',
  BOOLEAN: 'Booleano',
  LIBRE: 'Libre'
}

export const COLUMN_TYPE_KEYS = Object.keys(COLUMN_TYPES) as ColumnType[]

export const IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export const VALID_THEMES = ['dark', 'light'] as const
