import sqlite3 from 'sqlite3'
import { run, all, escapeIdent } from '../sqlite/queries'

export async function ensureMetaTable(db: sqlite3.Database): Promise<void> {
  await run(
    db,
    `CREATE TABLE IF NOT EXISTS _meta (
      table_name TEXT NOT NULL,
      col_name TEXT NOT NULL,
      col_order INTEGER NOT NULL,
      col_type TEXT NOT NULL,
      PRIMARY KEY (table_name, col_name)
    )`
  )
}

export interface MetaRow {
  col_name: string
  col_type: string
  col_order?: number
}

export async function getMeta(
  db: sqlite3.Database,
  tableName: string
): Promise<MetaRow[]> {
  await ensureMetaTable(db)
  return all<MetaRow>(
    db,
    'SELECT col_name, col_type FROM _meta WHERE table_name = ? ORDER BY col_order',
    [tableName]
  )
}

export async function getEffectiveMeta(
  db: sqlite3.Database,
  tableName: string
): Promise<MetaRow[]> {
  await ensureMetaTable(db)

  const meta = await all<MetaRow>(
    db,
    'SELECT col_name, col_type, col_order FROM _meta WHERE table_name = ? ORDER BY col_order',
    [tableName]
  )

  if (meta.length > 0) {
    return meta
  }

  interface PragmaInfo {
    cid: number
    name: string
    type: string
    notnull: number
    dflt_value: unknown
    pk: number
  }

  const info = await all<PragmaInfo>(
    db,
    `PRAGMA table_info(${escapeIdent(tableName)})`
  )

  return info
    .filter((c) => c.name !== 'id')
    .map((c, i) => ({
      col_name: c.name,
      col_type: 'LIBRE',
      col_order: i
    }))
}

export async function registerRowMeta(
  db: sqlite3.Database,
  tableName: string,
  columns: { name: string; type: string }[]
): Promise<void> {
  await ensureMetaTable(db)
  await run(db, 'DELETE FROM _meta WHERE table_name = ?', [tableName])

  for (let i = 0; i < columns.length; i++) {
    await run(
      db,
      'INSERT INTO _meta (table_name, col_name, col_order, col_type) VALUES (?, ?, ?, ?)',
      [tableName, columns[i].name, i, columns[i].type]
    )
  }
}

export async function validateRow(
  db: sqlite3.Database,
  tableName: string,
  rowData: Record<string, unknown>
): Promise<Record<string, unknown>> {
  if (!rowData || typeof rowData !== 'object') {
    throw new Error('Datos de registro invalidos.')
  }

  const { validateValue } = await import('../sqlite/validation')
  const meta = await getEffectiveMeta(db, tableName)

  if (meta.length === 0) {
    throw new Error('La tabla no tiene columnas registradas.')
  }

  const result: Record<string, unknown> = {}

  for (const m of meta) {
    const val = Object.prototype.hasOwnProperty.call(rowData, m.col_name)
      ? rowData[m.col_name]
      : null

    const v = validateValue(val, m.col_type)

    if (!v.ok) {
      throw new Error(`Columna "${m.col_name}": ${v.error}`)
    }

    result[m.col_name] = v.stored
  }

  return result
}
