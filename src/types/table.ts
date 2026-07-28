export type ColumnType = 'INTEGER' | 'REAL' | 'TEXT' | 'BOOLEAN' | 'LIBRE'

export interface ColumnDef {
  name: string
  type: ColumnType
}

export interface ColumnMeta {
  col_name: string
  col_type: ColumnType
}

export interface TableInfo {
  name: string
  columns: string[]
  types: ColumnMeta[]
  rowCount: number
}
