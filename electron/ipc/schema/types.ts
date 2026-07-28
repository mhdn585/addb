export const VALID_TYPES = ['INTEGER', 'REAL', 'TEXT', 'BOOLEAN', 'LIBRE'] as const

export type ValidType = (typeof VALID_TYPES)[number]

export const SQLITE_TYPE: Record<ValidType, string> = {
  INTEGER: 'INTEGER',
  REAL: 'REAL',
  TEXT: 'TEXT',
  BOOLEAN: 'INTEGER',
  LIBRE: 'BLOB'
}

export const IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export const FORBIDDEN_DB_NAME_RE = /[\\/:*?"<>|\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/
export const RESERVED_DB_NAME_RE = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i

export const VALID_THEMES = ['dark', 'light'] as const
