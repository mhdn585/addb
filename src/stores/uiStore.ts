import { create } from 'zustand'

export type AppView = 'home' | 'database'
export type DbPane = 'table' | 'empty' | 'builder' | 'overview' | 'type-select'
export type BuilderKind = 'registro' | 'inventario' | null

interface ModalAction {
  label: string
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  onClick: () => void
}

interface ModalState {
  open: boolean
  title: string
  body: string
  actions: ModalAction[]
}

interface UiState {
  currentView: AppView
  currentPane: DbPane
  builderKind: BuilderKind
  sidebarWidth: number
  tableMenuOpen: boolean
  modal: ModalState
  setView: (view: AppView) => void
  setPane: (pane: DbPane) => void
  openTypeSelect: () => void
  setBuilderKind: (kind: BuilderKind) => void
  setSidebarWidth: (width: number) => void
  toggleTableMenu: () => void
  closeTableMenu: () => void
  openModal: (title: string, body: string, actions: ModalAction[]) => void
  closeModal: () => void
}

const getSavedWidth = (): number => {
  try {
    const saved = localStorage.getItem('orderSqlSidebarWidth')
    if (saved) {
      const n = parseInt(saved, 10)
      if (!isNaN(n)) return Math.max(180, Math.min(420, n))
    }
  } catch {}
  return 240
}

export const useUiStore = create<UiState>((set) => ({
  currentView: 'home',
  currentPane: 'empty',
  builderKind: null,
  sidebarWidth: getSavedWidth(),
  tableMenuOpen: false,
  modal: { open: false, title: '', body: '', actions: [] },
  setView: (view) => set({ currentView: view }),
  setPane: (pane) => set({ currentPane: pane }),
  openTypeSelect: () => set({ currentPane: 'type-select', builderKind: null }),
  setBuilderKind: (kind) => set({ builderKind: kind }),
  setSidebarWidth: (width) => {
    const clamped = Math.max(180, Math.min(420, width))
    try {
      localStorage.setItem('orderSqlSidebarWidth', String(clamped))
    } catch {}
    set({ sidebarWidth: clamped })
  },
  toggleTableMenu: () => set((s) => ({ tableMenuOpen: !s.tableMenuOpen })),
  closeTableMenu: () => set({ tableMenuOpen: false }),
  openModal: (title, body, actions) =>
    set({ modal: { open: true, title, body, actions } }),
  closeModal: () =>
    set({ modal: { open: false, title: '', body: '', actions: [] } })
}))
