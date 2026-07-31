import { create } from 'zustand'
import { api } from '@/services/api'
import { IDENT_RE } from '@/utils/constants'
import {
  MAX_INVENTORY_ITEMS,
  MAX_PRODUCT_NAME_LENGTH,
  MIN_UNITS,
  MAX_UNITS
} from '@/types/inventory'
import type { InventoryItemInput } from '@/types/inventory'

export interface InventoryDraftItem {
  key: number
  producto: string
  unidades: string
}

export interface InventoryItemIssue {
  key: number
  field: 'producto' | 'unidades'
  message: string
}

export interface InventoryDraftIssues {
  nameError: string | null
  itemIssues: InventoryItemIssue[]
  canSubmit: boolean
}

const UNITS_RE = /^\d+$/

function createEmptyItem(key: number): InventoryDraftItem {
  return { key, producto: '', unidades: '' }
}

export function tableNameError(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'El nombre de la tabla es obligatorio.'
  if (IDENT_RE.test(trimmed)) return null
  if (/^[0-9]/.test(trimmed)) return 'El nombre debe empezar con una letra o guion bajo.'
  return 'Solo se permiten letras, numeros y guion bajo, sin espacios.'
}

function collectItemIssues(items: InventoryDraftItem[]): InventoryItemIssue[] {
  const issues: InventoryItemIssue[] = []
  const nameCounts = new Map<string, number>()

  for (const item of items) {
    const producto = item.producto.trim()

    if (!producto) {
      issues.push({
        key: item.key,
        field: 'producto',
        message: 'Escribe el nombre del producto.'
      })
    } else {
      if (producto.length > MAX_PRODUCT_NAME_LENGTH) {
        issues.push({
          key: item.key,
          field: 'producto',
          message: 'El nombre es demasiado largo.'
        })
      }
      const lower = producto.toLowerCase()
      nameCounts.set(lower, (nameCounts.get(lower) ?? 0) + 1)
    }

    const unidades = item.unidades.trim()

    if (unidades === '') {
      issues.push({
        key: item.key,
        field: 'unidades',
        message: 'Indica las unidades.'
      })
    } else if (!UNITS_RE.test(unidades)) {
      issues.push({
        key: item.key,
        field: 'unidades',
        message: 'Debe ser un numero entero.'
      })
    } else {
      const parsed = parseInt(unidades, 10)
      if (parsed < MIN_UNITS || parsed > MAX_UNITS) {
        issues.push({
          key: item.key,
          field: 'unidades',
          message: 'Valor fuera de rango.'
        })
      }
    }
  }

  for (const item of items) {
    const lower = item.producto.trim().toLowerCase()
    if (lower && (nameCounts.get(lower) ?? 0) > 1) {
      issues.push({
        key: item.key,
        field: 'producto',
        message: 'Producto duplicado.'
      })
    }
  }

  return issues
}

export function evaluateInventoryDraft(
  tableName: string,
  items: InventoryDraftItem[]
): InventoryDraftIssues {
  const nameError = tableNameError(tableName)
  const itemIssues = collectItemIssues(items)
  const hasContent = items.some(
    (i) => i.producto.trim() !== '' || i.unidades.trim() !== ''
  )

  return {
    nameError,
    itemIssues,
    canSubmit:
      !nameError &&
      itemIssues.length === 0 &&
      hasContent &&
      items.length > 0 &&
      items.length <= MAX_INVENTORY_ITEMS
  }
}

interface InventoryState {
  tableName: string
  items: InventoryDraftItem[]
  submitting: boolean
  nextKey: number
  setTableName: (name: string) => void
  addItem: () => void
  removeItem: (key: number) => void
  updateItem: (key: number, patch: { producto?: string; unidades?: string }) => void
  createInventory: (dbName: string) => Promise<number>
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

  createInventory: async (dbName: string) => {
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

    const payload: InventoryItemInput[] = items.map((i) => ({
      producto: i.producto.trim(),
      unidades: parseInt(i.unidades.trim(), 10)
    }))

    set({ submitting: true })

    try {
      const result = await api.inventory.create(dbName, tableName.trim(), payload)
      const { nextKey } = get()
      set({
        tableName: '',
        items: [createEmptyItem(nextKey)],
        nextKey: nextKey + 1
      })
      return result.inserted
    } finally {
      set({ submitting: false })
    }
  },

  reset: () =>
    set((state) => ({
      tableName: '',
      items: [createEmptyItem(state.nextKey)],
      submitting: false
    }))
}))
