import { create } from 'zustand'
import { api } from '@/services/api'
import type { TableInfo, ColumnDef, ColumnMeta } from '@/types/table'
import type { RowData } from '@/types/record'

interface TableState {
  tables: TableInfo[]
  currentTable: string | null
  columns: ColumnMeta[]
  rows: RowData[]
  selectedRowId: number | null
  loading: boolean
  fetchToken: number
  fetchTables: (dbName: string) => Promise<void>
  createTable: (dbName: string, tableName: string, columns: ColumnDef[]) => Promise<void>
  dropTable: (dbName: string, tableName: string) => Promise<void>
  setCurrentTable: (name: string | null) => void
  fetchRecords: (dbName: string, tableName: string) => Promise<void>
  insertRecord: (dbName: string, tableName: string, rowData: RowData) => Promise<void>
  updateRecord: (dbName: string, tableName: string, id: number, rowData: RowData) => Promise<void>
  deleteRecord: (dbName: string, tableName: string, id: number) => Promise<void>
  selectRow: (id: number | null) => void
  reset: () => void
}

export const useTableStore = create<TableState>((set, get) => ({
  tables: [],
  currentTable: null,
  columns: [],
  rows: [],
  selectedRowId: null,
  loading: false,
  fetchToken: 0,

  fetchTables: async (dbName: string) => {
    const token = get().fetchToken + 1
    set({ loading: true, fetchToken: token })
    try {
      const tables = await api.table.list(dbName)
      if (get().fetchToken !== token) return
      set({ tables, loading: false })
    } catch (err) {
      if (get().fetchToken === token) set({ loading: false })
      throw err
    }
  },

  createTable: async (dbName: string, tableName: string, columns: ColumnDef[]) => {
    await api.table.create(dbName, tableName, columns)
    await get().fetchTables(dbName)
  },

  dropTable: async (dbName: string, tableName: string) => {
    await api.table.drop(dbName, tableName)
    if (get().currentTable === tableName) {
      set({ currentTable: null, columns: [], rows: [], selectedRowId: null })
    }
    await get().fetchTables(dbName)
  },

  setCurrentTable: (name: string | null) => set({ currentTable: name, selectedRowId: null }),

  fetchRecords: async (dbName: string, tableName: string) => {
    const token = get().fetchToken + 1
    set({ loading: true, fetchToken: token })
    try {
      const data = await api.record.select(dbName, tableName)
      if (get().fetchToken !== token) return
      set({ columns: data.columns, rows: data.rows, loading: false })
    } catch (err) {
      if (get().fetchToken === token) set({ loading: false })
      throw err
    }
  },

  insertRecord: async (dbName: string, tableName: string, rowData: RowData) => {
    await api.record.insert(dbName, tableName, rowData)
    await get().fetchRecords(dbName, tableName)
  },

  updateRecord: async (dbName: string, tableName: string, id: number, rowData: RowData) => {
    await api.record.update(dbName, tableName, id, rowData)
    await get().fetchRecords(dbName, tableName)
  },

  deleteRecord: async (dbName: string, tableName: string, id: number) => {
    await api.record.remove(dbName, tableName, id)
    if (get().selectedRowId === id) {
      set({ selectedRowId: null })
    }
    await get().fetchRecords(dbName, tableName)
  },

  selectRow: (id: number | null) => set({ selectedRowId: id }),

  reset: () =>
    set({
      tables: [],
      currentTable: null,
      columns: [],
      rows: [],
      selectedRowId: null,
      loading: false,
      fetchToken: get().fetchToken + 1
    })
}))
