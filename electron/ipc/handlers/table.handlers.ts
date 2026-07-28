import { ipcMain } from 'electron'
import { openDb, closeDb, all, run, escapeIdent } from '../sqlite/queries'
import { ensureMetaTable, registerRowMeta } from '../schema/meta'
import { IDENT_RE, VALID_TYPES, SQLITE_TYPE } from '../schema/types'
import type { MetaRow } from '../schema/meta'

interface TableListRow {
  name: string
  columns: string[]
  types: MetaRow[]
  rowCount: number
}

async function fetchAllMeta(
  db: import('sqlite3').Database
): Promise<Map<string, MetaRow[]>> {
  await ensureMetaTable(db)

  const rows = await all<MetaRow & { table_name: string }>(
    db,
    'SELECT table_name, col_name, col_type, col_order FROM _meta ORDER BY table_name, col_order'
  )

  const map = new Map<string, MetaRow[]>()

  for (const r of rows) {
    const existing = map.get(r.table_name)
    if (existing) {
      existing.push({ col_name: r.col_name, col_type: r.col_type, col_order: r.col_order })
    } else {
      map.set(r.table_name, [{ col_name: r.col_name, col_type: r.col_type, col_order: r.col_order }])
    }
  }

  return map
}

async function fetchPragmaMeta(
  db: import('sqlite3').Database,
  tableName: string
): Promise<MetaRow[]> {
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

async function fetchAllCounts(
  db: import('sqlite3').Database,
  tableNames: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>()

  if (tableNames.length === 0) {
    return counts
  }

  const parts = tableNames.map(
    (name) =>
      `SELECT ${escapeIdent(name)} AS tname, COUNT(*) AS c FROM ${escapeIdent(name)}`
  )

  const sql = parts.join(' UNION ALL ')

  try {
    const rows = await all<{ tname: string; c: number }>(db, sql)
    for (const r of rows) {
      counts.set(r.tname, r.c)
    }
  } catch {
    for (const name of tableNames) {
      try {
        const row = await all<{ c: number }>(
          db,
          `SELECT COUNT(*) AS c FROM ${escapeIdent(name)}`
        )
        counts.set(name, row[0]?.c ?? 0)
      } catch {
        counts.set(name, 0)
      }
    }
  }

  return counts
}

export function registerTableHandlers(): void {
  ipcMain.handle('table:list', async (_evt, dbName: string) => {
    const { dbPath } = await import('../sqlite/connection')
    const filePath = dbPath(dbName)
    const db = await openDb(filePath)

    try {
      const tableRows = await all<{ name: string }>(
        db,
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != '_meta' ORDER BY name"
      )

      const tableNames = tableRows.map((r) => r.name)

      if (tableNames.length === 0) {
        return []
      }

      const metaMap = await fetchAllMeta(db)
      const countMap = await fetchAllCounts(db, tableNames)

      const result: TableListRow[] = []

      for (const name of tableNames) {
        let meta = metaMap.get(name)

        if (!meta || meta.length === 0) {
          meta = await fetchPragmaMeta(db, name)
        }

        result.push({
          name,
          columns: meta.map((m) => m.col_name),
          types: meta,
          rowCount: countMap.get(name) ?? 0
        })
      }

      return result
    } finally {
      await closeDb(db)
    }
  })

  ipcMain.handle(
    'table:create',
    async (
      _evt,
      dbName: string,
      tableName: string,
      columns: { name: string; type: string }[]
    ) => {
      if (!tableName || !IDENT_RE.test(tableName)) {
        throw new Error(
          'Nombre de tabla invalido. Debe iniciar con letra o guion bajo y contener solo letras, numeros y guion bajo.'
        )
      }

      if (!Array.isArray(columns) || columns.length === 0) {
        throw new Error('Debe definir al menos una columna.')
      }

      const seen = new Set<string>()

      for (const c of columns) {
        if (!c.name || !IDENT_RE.test(c.name)) {
          throw new Error(`Nombre de columna invalido: "${c.name}".`)
        }

        if (!VALID_TYPES.includes(c.type as never)) {
          throw new Error(`Tipo invalido para la columna "${c.name}": ${c.type}.`)
        }

        const lower = c.name.toLowerCase()

        if (seen.has(lower)) {
          throw new Error(`Columna duplicada: "${c.name}".`)
        }

        seen.add(lower)
      }

      const { dbPath } = await import('../sqlite/connection')
      const filePath = dbPath(dbName)
      const db = await openDb(filePath)

      try {
        const exists = await all<{ name: string }>(
          db,
          "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
          [tableName]
        )

        if (exists.length > 0) {
          throw new Error('Ya existe una tabla con ese nombre.')
        }

        const defs = columns
          .map(
            (c) =>
              `${escapeIdent(c.name)} ${SQLITE_TYPE[c.type as keyof typeof SQLITE_TYPE]}`
          )
          .join(', ')

        const sql = `CREATE TABLE ${escapeIdent(tableName)} (id INTEGER PRIMARY KEY AUTOINCREMENT, ${defs})`

        await run(db, sql)
        await ensureMetaTable(db)
        await registerRowMeta(db, tableName, columns)

        return { ok: true }
      } finally {
        await closeDb(db)
      }
    }
  )

  ipcMain.handle('table:drop', async (_evt, dbName: string, tableName: string) => {
    const { dbPath } = await import('../sqlite/connection')
    const filePath = dbPath(dbName)
    const db = await openDb(filePath)

    try {
      await run(db, `DROP TABLE IF EXISTS ${escapeIdent(tableName)}`)
      await run(db, 'DELETE FROM _meta WHERE table_name = ?', [tableName])

      return { ok: true }
    } finally {
      await closeDb(db)
    }
  })
}
