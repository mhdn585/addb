import { create } from 'zustand'
import { api } from '@/services/api'
import { tableNameIssue } from '@/utils/validation'
import {
  MAX_INVENTORY_ITEMS,
  MAX_PRODUCT_NAME_LENGTH,
  MIN_UNITS
} from '@/types/inventory'
import type { InventoryItemInput } from '@/types/inventory'

export interface InventoryDraftItem {
  key: number
  producto: string
}

export interface InventoryItemIssue {
  key: number
  message: string
}

export interface InventoryDraftIssues {
  nameError: string | null
  itemIssues: InventoryItemIssue[]
  canSubmit: boolean
}

function createEmptyItem(key: number): InventoryDraftItem {
  return { key, producto: '' }
}

function collectItemIssues(items: InventoryDraftItem[]): InventoryItemIssue[] {
  const issues: InventoryItemIssue[] = []
  const nameCounts = new Map<string, number>()
  for (const item of items) {
    const producto = item.producto.trim()
    if (!producto) continue
    if (producto.length > MAX_PRODUCT_NAME_LENGTH) {
      issues.push({ key: item.key, message: 'El nombre es demasiado largo.' })
    }
    const lower = producto.toLowerCase()
    nameCounts.set(lower, (nameCounts.get(lower) ?? 0) + 1)
  }
  for (const item of items) {
    const producto = item.producto.trim()
    if (!producto) continue
    const lower = producto.toLowerCase()
    if ((nameCounts.get(lower) ?? 0) > 1) {
      issues.push({ key: item.key, message: 'Producto duplicado.' })
    }
  }
  return issues
}

export function evaluateInventoryDraft(
  tableName: string,
  items: InventoryDraftItem[]
): InventoryDraftIssues {
  const nameError = tableNameIssue(tableName)
  const itemIssues = collectItemIssues(items)
  const hasContent = items.some((i) => i.producto.trim() !== '')
  const canSubmit =
    !nameError &&
    itemIssues.length === 0 &&
    hasContent &&
    items.length > 0 &&
    items.length <= MAX_INVENTORY_ITEMS
  return { nameError, itemIssues, canSubmit }
}

interface InventoryState {
  tableName: string
  items: InventoryDraftItem[]
  submitting: boolean
  nextKey: number
  setTableName: (name: string) => void
  addItem: () => void
  removeItem: (key: number) => void
  updateItem: (key: number, patch: { producto?: string }) => void
  createInventory: (dbName: string) => Promise<string>
  reset: () => void
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  tableName: '',
  items: [createEmptyItem(1)],
  submitting: false,
  nextKey: 2,
  setTableName: (name) => set({ tableName: name }),
  addItem: () => {
    const { items, nextKey } = get()
    if (items.length >= MAX_INVENTORY_ITEMS) {
      throw new Error('Limite de productos alcanzado (' + MAX_INVENTORY_ITEMS + ').')
    }
    set({ items: [...items, createEmptyItem(nextKey)], nextKey: nextKey + 1 })
  },
  removeItem: (key) => {
    const { items, nextKey } = get()
    if (items.length <= 1) {
      set({ items: [createEmptyItem(nextKey)], nextKey: nextKey + 1 })
      return
    }
    set({ items: items.filter((i) => i.key !== key) })
  },
  updateItem: (key, patch) =>
    set((state) => ({
      items: state.items.map((i) => (i.key === key ? { ...i, ...patch } : i))
    })),
  createInventory: async (dbName) => {
    const { tableName, items, submitting } = get()
    if (submitting) {
      throw new Error('La creacion ya esta en curso.')
    }
    const evaluation = evaluateInventoryDraft(tableName, items)
    if (evaluation.nameError) {
      throw new Error(evaluation.nameError)
    }
    if (evaluation.itemIssues.length > 0) {
      throw new Error('Revisa los productos marcados antes de crear la tabla.')
    }
    const createdName = tableName.trim()
    const payload: InventoryItemInput[] = items
      .filter((i) => i.producto.trim())
      .map((i) => ({ producto: i.producto.trim(), unidades: MIN_UNITS }))
    if (payload.length === 0) {
      throw new Error('Agrega al menos un producto.')
    }
    set({ submitting: true })
    try {
      await api.inventory.create(dbName, createdName, payload)
      const { nextKey } = get()
      set({
        tableName: '',
        items: [createEmptyItem(nextKey)],
        nextKey: nextKey + 1
      })
      return createdName
    } finally {
      set({ submitting: false })
    }
  },
  reset: () =>
    set((state) => ({
      tableName: '',
      items: [createEmptyItem(state.nextKey)],
      submitting: false,
      nextKey: state.nextKey + 1
    }))
}))
