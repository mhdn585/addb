import { contextBridge, ipcRenderer } from 'electron'

export interface DbListEntry {
  name: string
  displayName: string
  size: number
  mtime: string
}

export interface DbCreateResult {
  ok: boolean
  name: string
  displayName: string
}

export interface DbResetResult {
  ok: boolean
  removed: number
}

export interface OkResult {
  ok: boolean
}

export interface ColumnDef {
  name: string
  type: string
}

export interface ColumnMeta {
  col_name: string
  col_type: string
}

export interface TableInfo {
  name: string
  columns: string[]
  types: ColumnMeta[]
  rowCount: number
}

export interface SelectResult {
  columns: ColumnMeta[]
  rows: Record<string, unknown>[]
}

export interface InsertResult {
  ok: boolean
  id: number
}

export interface InventoryItemInput {
  producto: string
  unidades: number
}

export interface InventoryCreateResult {
  ok: boolean
  inserted: number
}

export interface ElectronApi {
  db: {
    list: () => Promise<DbListEntry[]>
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
    insert: (dbName: string, tableName: string, rowData: Record<string, unknown>) => Promise<InsertResult>
    update: (dbName: string, tableName: string, id: number, rowData: Record<string, unknown>) => Promise<OkResult>
    remove: (dbName: string, tableName: string, id: number) => Promise<OkResult>
  }
  inventory: {
    create: (
      dbName: string,
      tableName: string,
      items: InventoryItemInput[]
    ) => Promise<InventoryCreateResult>
  }
}

const api: ElectronApi = {
  db: {
    list: () => ipcRenderer.invoke('db:list'),
    create: (name: string) => ipcRenderer.invoke('db:create', name),
    remove: (name: string) => ipcRenderer.invoke('db:delete', name),
    reset: () => ipcRenderer.invoke('db:reset'),
    dir: () => ipcRenderer.invoke('db:dir')
  },
  table: {
    list: (dbName: string) => ipcRenderer.invoke('table:list', dbName),
    create: (dbName: string, tableName: string, columns: ColumnDef[]) =>
      ipcRenderer.invoke('table:create', dbName, tableName, columns),
    drop: (dbName: string, tableName: string) =>
      ipcRenderer.invoke('table:drop', dbName, tableName)
  },
  record: {
    select: (dbName: string, tableName: string) =>
      ipcRenderer.invoke('record:select', dbName, tableName),
    insert: (dbName: string, tableName: string, rowData: Record<string, unknown>) =>
      ipcRenderer.invoke('record:insert', dbName, tableName, rowData),
    update: (dbName: string, tableName: string, id: number, rowData: Record<string, unknown>) =>
      ipcRenderer.invoke('record:update', dbName, tableName, id, rowData),
    remove: (dbName: string, tableName: string, id: number) =>
      ipcRenderer.invoke('record:delete', dbName, tableName, id)
  },
  inventory: {
    create: (dbName: string, tableName: string, items: InventoryItemInput[]) =>
      ipcRenderer.invoke('inventory:create', dbName, tableName, items)
  }
}

contextBridge.exposeInMainWorld('api', api)
