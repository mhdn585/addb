import { create } from 'zustand'
import type { ColumnType } from '@/types/table'

export type BuilderStep = 'name' | 'count' | 'cols'

export interface BuilderColumn {
  name: string
  type: ColumnType
  state: 'pending' | 'naming' | 'choosing' | 'done'
}

interface BuilderState {
  step: BuilderStep
  tableName: string
  colCount: number
  columns: BuilderColumn[]
  openDropdownIndex: number | null

  setStep: (step: BuilderStep) => void
  setTableName: (name: string) => void
  setColCount: (count: number) => void
  initColumns: (count: number) => void
  setColumnName: (index: number, name: string) => void
  setColumnType: (index: number, type: ColumnType) => void
  setColumnState: (index: number, state: BuilderColumn['state']) => void
  setOpenDropdown: (index: number | null) => void
  reset: () => void
}

const initialColumns = (): BuilderColumn[] => []

export const useBuilderStore = create<BuilderState>((set) => ({
  step: 'name',
  tableName: '',
  colCount: 0,
  columns: initialColumns(),
  openDropdownIndex: null,

  setStep: (step) => set({ step }),

  setTableName: (name) => set({ tableName: name }),

  setColCount: (count) => set({ colCount: count }),

  initColumns: (count) => {
    set((state) => {
      const existing = state.columns
      if (existing.length === count) return state

      const cols: BuilderColumn[] = Array.from({ length: count }, (_, i) => ({
        name: existing[i]?.name ?? '',
        type: existing[i]?.type ?? 'INTEGER',
        state: existing[i]?.state ?? 'pending'
      }))
      return { columns: cols }
    })
  },

  setColumnName: (index, name) =>
    set((state) => ({
      columns: state.columns.map((c, i) => (i === index ? { ...c, name } : c))
    })),

  setColumnType: (index, type) =>
    set((state) => ({
      columns: state.columns.map((c, i) => (i === index ? { ...c, type } : c))
    })),

  setColumnState: (index, colState) =>
    set((state) => ({
      columns: state.columns.map((c, i) => (i === index ? { ...c, state: colState } : c))
    })),

  setOpenDropdown: (index) => set({ openDropdownIndex: index }),

  reset: () =>
    set({
      step: 'name',
      tableName: '',
      colCount: 0,
      columns: [],
      openDropdownIndex: null
    })
}))
