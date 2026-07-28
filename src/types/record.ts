import type { ColumnMeta } from './table'

export type RowData = Record<string, string | number | boolean | null>

export interface SelectResult {
  columns: ColumnMeta[]
  rows: RowData[]
}

export interface InsertResult {
  ok: boolean
  id: number
}
