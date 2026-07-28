import { useCallback, useRef } from 'react'
import { useTableStore } from '@/stores/tableStore'
import { useToast } from './useToast'
import type { ColumnDef } from '@/types/table'
import type { RowData } from '@/types/record'

const ERROR_DEDUP_WINDOW_MS = 1500

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

export function useTable() {
  const tables = useTableStore((s) => s.tables)
  const currentTable = useTableStore((s) => s.currentTable)
  const columns = useTableStore((s) => s.columns)
  const rows = useTableStore((s) => s.rows)
  const selectedRowId = useTableStore((s) => s.selectedRowId)
  const loading = useTableStore((s) => s.loading)

  const storeFetchTables = useTableStore((s) => s.fetchTables)
  const storeCreateTable = useTableStore((s) => s.createTable)
  const storeDropTable = useTableStore((s) => s.dropTable)
  const storeSetCurrentTable = useTableStore((s) => s.setCurrentTable)
  const storeFetchRecords = useTableStore((s) => s.fetchRecords)
  const storeInsertRecord = useTableStore((s) => s.insertRecord)
  const storeUpdateRecord = useTableStore((s) => s.updateRecord)
  const storeDeleteRecord = useTableStore((s) => s.deleteRecord)
  const storeSelectRow = useTableStore((s) => s.selectRow)
  const storeReset = useTableStore((s) => s.reset)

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

  const fetchTables = useCallback(
    async (dbName: string) => {
      try {
        await storeFetchTables(dbName)
      } catch (err: unknown) {
        notifyError('Error al abrir la base de datos: ' + errorMessage(err))
      }
    },
    [storeFetchTables, notifyError]
  )

  const createTable = useCallback(
    async (dbName: string, tableName: string, cols: ColumnDef[]) => {
      try {
        await storeCreateTable(dbName, tableName, cols)
        showToast('Tabla creada.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo crear la tabla: ' + errorMessage(err))
        throw err
      }
    },
    [storeCreateTable, notifyError, showToast]
  )

  const dropTable = useCallback(
    async (dbName: string, tableName: string) => {
      try {
        await storeDropTable(dbName, tableName)
        showToast('Tabla eliminada.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo eliminar: ' + errorMessage(err))
      }
    },
    [storeDropTable, notifyError, showToast]
  )

  const fetchRecords = useCallback(
    async (dbName: string, tableName: string) => {
      try {
        await storeFetchRecords(dbName, tableName)
      } catch (err: unknown) {
        notifyError('No se pudo cargar la tabla: ' + errorMessage(err))
      }
    },
    [storeFetchRecords, notifyError]
  )

  const insertRecord = useCallback(
    async (dbName: string, tableName: string, rowData: RowData) => {
      try {
        await storeInsertRecord(dbName, tableName, rowData)
        showToast('Registro agregado.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo agregar: ' + errorMessage(err))
        throw err
      }
    },
    [storeInsertRecord, notifyError, showToast]
  )

  const updateRecord = useCallback(
    async (dbName: string, tableName: string, id: number, rowData: RowData) => {
      try {
        await storeUpdateRecord(dbName, tableName, id, rowData)
        showToast('Guardado.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo guardar: ' + errorMessage(err))
        throw err
      }
    },
    [storeUpdateRecord, notifyError, showToast]
  )

  const deleteRecord = useCallback(
    async (dbName: string, tableName: string, id: number) => {
      try {
        await storeDeleteRecord(dbName, tableName, id)
        showToast('Registro eliminado.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo eliminar: ' + errorMessage(err))
      }
    },
    [storeDeleteRecord, notifyError, showToast]
  )

  return {
    tables,
    currentTable,
    columns,
    rows,
    selectedRowId,
    loading,
    fetchTables,
    createTable,
    dropTable,
    setCurrentTable: storeSetCurrentTable,
    fetchRecords,
    insertRecord,
    updateRecord,
    deleteRecord,
    selectRow: storeSelectRow,
    reset: storeReset
  }
}
