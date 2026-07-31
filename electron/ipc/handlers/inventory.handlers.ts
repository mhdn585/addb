import { ipcMain } from 'electron'
import { openDb, closeDb, all, run, escapeIdent } from '../sqlite/queries'
import { ensureMetaTable, registerRowMeta } from '../schema/meta'
import { IDENT_RE } from '../schema/types'

interface InventoryItemInput {
  producto: string
  unidades: number
}

interface NormalizedInventoryItem {
  producto: string
  unidades: number
}

interface InventoryCreateResult {
  ok: boolean
  inserted: number
}

const MAX_ITEMS = 10000
const MAX_PRODUCT_LENGTH = 500

const INVENTORY_COLUMNS = [
  { name: 'producto', type: 'TEXT' },
  { name: 'unidades', type: 'INTEGER' }
]

function normalizeItems(items: unknown): NormalizedInventoryItem[] {
  if (!Array.isArray(items)) {
    throw new Error('Debe proporcionar la lista de productos.')
  }

  if (items.length === 0) {
    throw new Error('Debe agregar al menos un producto.')
  }

  if (items.length > MAX_ITEMS) {
    throw new Error(
      'La lista de productos es demasiado grande. Use ' + MAX_ITEMS + ' productos o menos.'
    )
  }

  const normalized: NormalizedInventoryItem[] = []

  for (const item of items as InventoryItemInput[]) {
    if (!item || typeof item !== 'object') {
      throw new Error('Cada producto debe ser un objeto con nombre y unidades.')
    }

    const producto = typeof item.producto === 'string' ? item.producto.trim() : ''

    if (!producto) {
      throw new Error('Hay productos sin nombre.')
    }

    if (producto.length > MAX_PRODUCT_LENGTH) {
      throw new Error(
        'El nombre del producto "' +
          producto.slice(0, 40) +
          '..." es demasiado largo. Use ' +
          MAX_PRODUCT_LENGTH +
          ' caracteres o menos.'
      )
    }

    const unidades = item.unidades

    if (typeof unidades !== 'number' || !Number.isInteger(unidades)) {
      throw new Error('Unidades invalidas para el producto "' + producto + '".')
    }

    if (unidades < 0) {
      throw new Error('Las unidades no pueden ser negativas para el producto "' + producto + '".')
    }

    normalized.push({ producto, unidades })
  }

  return normalized
}

export function registerInventoryHandlers(): void {
  ipcMain.handle(
    'inventory:create',
    async (
      _evt,
      dbName: string,
      tableName: string,
      items: InventoryItemInput[]
    ): Promise<InventoryCreateResult> => {
      if (!tableName || !IDENT_RE.test(tableName)) {
        throw new Error(
          'Nombre de tabla invalido. Debe iniciar con letra o guion bajo y contener solo letras, numeros y guion bajo.'
        )
      }

      const normalized = normalizeItems(items)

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

        const sql =
          'CREATE TABLE ' +
          escapeIdent(tableName) +
          ' (id INTEGER PRIMARY KEY AUTOINCREMENT, producto TEXT, unidades INTEGER)'

        await run(db, sql)
        await ensureMetaTable(db)
        await registerRowMeta(db, tableName, INVENTORY_COLUMNS)

        await run(db, 'BEGIN TRANSACTION')

        try {
          for (const item of normalized) {
            await run(
              db,
              'INSERT INTO ' + escapeIdent(tableName) + ' (producto, unidades) VALUES (?, ?)',
              [item.producto, item.unidades]
            )
          }

          await run(db, 'COMMIT')
        } catch (err) {
          await run(db, 'ROLLBACK').catch(() => undefined)
          throw err
        }

        return { ok: true, inserted: normalized.length }
      } finally {
        await closeDb(db)
      }
    }
  )
}
