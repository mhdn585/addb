import { ipcMain } from 'electron'
import fs from 'fs'
import path from 'path'
import { getDbDir, ensureDbDir, dbPath } from '../sqlite/connection'
import { openDb, closeDb } from '../sqlite/queries'
import { assertValidDbName, dbFileName } from '../sqlite/validation'
import { ensureMetaTable } from '../schema/meta'

interface DbListEntry {
  name: string
  displayName: string
  size: number
  mtime: string
}

interface DbResetResult {
  ok: boolean
  removed: number
}

function isDbFile(fileName: string): boolean {
  const lower = fileName.toLowerCase()
  return lower.endsWith('.sqlite') || lower.endsWith('.db')
}

export function registerDbHandlers(): void {
  ipcMain.handle('db:list', async (): Promise<DbListEntry[]> => {
    ensureDbDir()

    const dir = getDbDir()
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    const dbs: DbListEntry[] = []

    for (const entry of entries) {
      if (!entry.isFile()) {
        continue
      }

      if (!isDbFile(entry.name)) {
        continue
      }

      try {
        const full = path.join(dir, entry.name)
        const stat = fs.statSync(full)

        dbs.push({
          name: entry.name,
          displayName: entry.name.replace(/\.(sqlite|db)$/i, ''),
          size: stat.size,
          mtime: stat.mtime.toISOString()
        })
      } catch {
        continue
      }
    }

    dbs.sort((a, b) => new Date(b.mtime).getTime() - new Date(a.mtime).getTime())

    return dbs
  })

  ipcMain.handle('db:create', async (_evt, name: string) => {
    const safeName = assertValidDbName(name)
    const fileName = dbFileName(safeName)
    const filePath = path.join(getDbDir(), fileName)

    if (fs.existsSync(filePath)) {
      throw new Error('Ya existe una base de datos con ese nombre.')
    }

    const db = await openDb(filePath)

    try {
      await ensureMetaTable(db)
    } finally {
      await closeDb(db)
    }

    return {
      ok: true,
      name: fileName,
      displayName: fileName.replace(/\.(sqlite|db)$/i, '')
    }
  })

  ipcMain.handle('db:delete', async (_evt, name: string) => {
    const filePath = dbPath(name)

    if (!fs.existsSync(filePath)) {
      throw new Error('La base de datos no existe.')
    }

    fs.unlinkSync(filePath)

    return { ok: true }
  })

  ipcMain.handle('db:reset', async (): Promise<DbResetResult> => {
    ensureDbDir()

    const dir = getDbDir()
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    let removed = 0

    for (const entry of entries) {
      if (!entry.isFile()) {
        continue
      }

      if (!isDbFile(entry.name)) {
        continue
      }

      try {
        const full = path.join(dir, entry.name)
        fs.unlinkSync(full)
        removed++
      } catch {
        continue
      }
    }

    return { ok: true, removed }
  })

  ipcMain.handle('db:dir', async (): Promise<string> => {
    ensureDbDir()
    return getDbDir()
  })
}
