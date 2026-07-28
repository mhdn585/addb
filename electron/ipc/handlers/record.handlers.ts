import { ipcMain } from 'electron'
import { openDb, closeDb, all, run, escapeIdent } from '../sqlite/queries'
import { getEffectiveMeta, validateRow } from '../schema/meta'

export function registerRecordHandlers(): void {
  ipcMain.handle(
    'record:select',
    async (_evt, dbName: string, tableName: string) => {
      const filePath = (await import('../sqlite/connection')).dbPath(dbName)
      const db = await openDb(filePath)

      try {
        const meta = await getEffectiveMeta(db, tableName)
        const cols = meta.map((m) => escapeIdent(m.col_name)).join(', ')

        const sql = cols
          ? `SELECT id, ${cols} FROM ${escapeIdent(tableName)} ORDER BY id`
          : `SELECT id FROM ${escapeIdent(tableName)} ORDER BY id`

        const rows = await all(db, sql)

        return {
          columns: meta.map((m) => ({ col_name: m.col_name, col_type: m.col_type })),
          rows
        }
      } finally {
        await closeDb(db)
      }
    }
  )

  ipcMain.handle(
    'record:insert',
    async (_evt, dbName: string, tableName: string, rowData: Record<string, unknown>) => {
      const filePath = (await import('../sqlite/connection')).dbPath(dbName)
      const db = await openDb(filePath)

      try {
        const validated = await validateRow(db, tableName, rowData)
        const keys = Object.keys(validated)

        let res

        if (keys.length === 0) {
          res = await run(db, `INSERT INTO ${escapeIdent(tableName)} DEFAULT VALUES`)
        } else {
          const cols = keys.map(escapeIdent).join(', ')
          const placeholders = keys.map(() => '?').join(', ')
          const vals = keys.map((k) => validated[k])

          res = await run(
            db,
            `INSERT INTO ${escapeIdent(tableName)} (${cols}) VALUES (${placeholders})`,
            vals
          )
        }

        return { ok: true, id: res.lastID }
      } finally {
        await closeDb(db)
      }
    }
  )

  ipcMain.handle(
    'record:update',
    async (
      _evt,
      dbName: string,
      tableName: string,
      id: number,
      rowData: Record<string, unknown>
    ) => {
      const rowId = parseInt(String(id), 10)

      if (!Number.isInteger(rowId)) {
        throw new Error('Identificador de registro invalido.')
      }

      const filePath = (await import('../sqlite/connection')).dbPath(dbName)
      const db = await openDb(filePath)

      try {
        const validated = await validateRow(db, tableName, rowData)
        const keys = Object.keys(validated)

        if (keys.length === 0) {
          return { ok: true }
        }

        const sets = keys.map((k) => `${escapeIdent(k)} = ?`).join(', ')
        const vals = keys.map((k) => validated[k])

        vals.push(rowId)

        await run(
          db,
          `UPDATE ${escapeIdent(tableName)} SET ${sets} WHERE id = ?`,
          vals
        )

        return { ok: true }
      } finally {
        await closeDb(db)
      }
    }
  )

  ipcMain.handle(
    'record:delete',
    async (_evt, dbName: string, tableName: string, id: number) => {
      const rowId = parseInt(String(id), 10)

      if (!Number.isInteger(rowId)) {
        throw new Error('Identificador de registro invalido.')
      }

      const filePath = (await import('../sqlite/connection')).dbPath(dbName)
      const db = await openDb(filePath)

      try {
        await run(db, `DELETE FROM ${escapeIdent(tableName)} WHERE id = ?`, [rowId])
        return { ok: true }
      } finally {
        await closeDb(db)
      }
    }
  )
}
