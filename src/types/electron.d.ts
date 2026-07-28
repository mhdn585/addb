import type { DbInfo, DbCreateResult, OkResult } from '@/types/database'
import type { TableInfo, ColumnDef } from '@/types/table'
import type { SelectResult, InsertResult, RowData } from '@/types/record'

export interface DbResetResult {
  ok: boolean
  removed: number
}

export interface ElectronApi {
  db: {
    list: () => Promise<DbInfo[]>
    create: (name: string) => Promise<DbCreateResult>
    remove: (name: string) => Promise<OkResult>
    reset: () => Promise<DbResetResult>
    dir: () => Promise<string>
  }
  table: {
    list: (dbName: string) => Promise<TableInfo[]>
    create: (dbName: string, tableName: string, columns: ColumnDef[]) => Promise<OkResult>
    drop: (dbName: string, tableName: string) => Promise<OkResult>
  }
  record: {
    select: (dbName: string, tableName: string) => Promise<SelectResult>
    insert: (dbName: string, tableName: string, rowData: RowData) => Promise<InsertResult>
    update: (dbName: string, tableName: string, id: number, rowData: RowData) => Promise<OkResult>
    remove: (dbName: string, tableName: string, id: number) => Promise<OkResult>
  }
}

declare global {
  interface Window {
    api: ElectronApi
  }
}
