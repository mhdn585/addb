import { create } from 'zustand'
import { api } from '@/services/api'
import type { DbInfo } from '@/types/database'
import type { DbResetResult } from '@/types/electron'

interface DbState {
  databases: DbInfo[]
  currentDb: string | null
  loading: boolean
  error: string | null
  fetchToken: number
  fetchDatabases: () => Promise<void>
  createDatabase: (name: string) => Promise<void>
  deleteDatabase: (name: string) => Promise<void>
  resetAll: () => Promise<DbResetResult>
  setCurrentDb: (name: string | null) => void
}

export const useDbStore = create<DbState>((set, get) => ({
  databases: [],
  currentDb: null,
  loading: false,
  error: null,
  fetchToken: 0,

  fetchDatabases: async () => {
    const token = get().fetchToken + 1
    set({ loading: true, error: null, fetchToken: token })

    const dbs = await api.db.list()

    if (get().fetchToken !== token) {
      return
    }

    set({ databases: dbs, loading: false })
  },

  createDatabase: async (name: string) => {
    await api.db.create(name)
    await get().fetchDatabases()
  },

  deleteDatabase: async (name: string) => {
    await api.db.remove(name)

    if (get().currentDb === name) {
      set({ currentDb: null })
    }

    await get().fetchDatabases()
  },

  resetAll: async () => {
    const result = await api.db.reset()

    set({
      databases: [],
      currentDb: null,
      loading: false,
      error: null,
      fetchToken: get().fetchToken + 1
    })

    return result
  },

  setCurrentDb: (name: string | null) => set({ currentDb: name })
}))
