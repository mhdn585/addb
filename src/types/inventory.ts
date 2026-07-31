export interface InventoryItemInput {
  producto: string
  unidades: number
}

export interface InventoryCreateResult {
  ok: boolean
  inserted: number
}

export interface InventoryColumnDef {
  name: string
  type: 'TEXT' | 'INTEGER'
}

export const INVENTORY_COLUMNS: InventoryColumnDef[] = [
  { name: 'producto', type: 'TEXT' },
  { name: 'unidades', type: 'INTEGER' }
]

export const MAX_INVENTORY_ITEMS = 10000
export const MAX_PRODUCT_NAME_LENGTH = 500
export const MIN_UNITS = 0
export const MAX_UNITS = 1000000000
