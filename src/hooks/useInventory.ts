import { useCallback, useRef } from 'react'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useToast } from './useToast'

const ERROR_DEDUP_WINDOW_MS = 1500

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

export function useInventory() {
  const tableName = useInventoryStore((s) => s.tableName)
  const items = useInventoryStore((s) => s.items)
  const submitting = useInventoryStore((s) => s.submitting)
  const storeSetTableName = useInventoryStore((s) => s.setTableName)
  const storeAddItem = useInventoryStore((s) => s.addItem)
  const storeRemoveItem = useInventoryStore((s) => s.removeItem)
  const storeUpdateItem = useInventoryStore((s) => s.updateItem)
  const storeCreateInventory = useInventoryStore((s) => s.createInventory)
  const storeReset = useInventoryStore((s) => s.reset)
  const { showToast } = useToast()
  const lastErrorRef = useRef<{ message: string; at: number } | null>(null)

  const notifyError = useCallback(
    (message: string) => {
      const now = Date.now()
      const last = lastErrorRef.current
      if (last && last.message === message && now - last.at < ERROR_DEDUP_WINDOW_MS) {
        return
      }
      lastErrorRef.current = { message, at: now }
      showToast(message, 'error')
    },
    [showToast]
  )

  const addItem = useCallback(() => {
    try {
      storeAddItem()
    } catch (err: unknown) {
      notifyError(errorMessage(err))
    }
  }, [storeAddItem, notifyError])

  const createInventory = useCallback(
    async (dbName: string) => {
      try {
        const inserted = await storeCreateInventory(dbName)
        showToast(
          'Tabla de inventario creada con ' +
            inserted +
            ' producto' +
            (inserted !== 1 ? 's' : '') +
            '.',
          'success'
        )
        return inserted
      } catch (err: unknown) {
        notifyError('No se pudo crear el inventario: ' + errorMessage(err))
        throw err
      }
    },
    [storeCreateInventory, notifyError, showToast]
  )

  return {
    tableName,
    items,
    submitting,
    setTableName: storeSetTableName,
    addItem,
    removeItem: storeRemoveItem,
    updateItem: storeUpdateItem,
    createInventory,
    reset: storeReset
  }
}
