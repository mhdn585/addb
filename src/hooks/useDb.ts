import { useCallback, useRef } from 'react'
import { useDbStore } from '@/stores/dbStore'
import { useToast } from './useToast'

const ERROR_DEDUP_WINDOW_MS = 1500

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

export function useDb() {
  const databases = useDbStore((s) => s.databases)
  const currentDb = useDbStore((s) => s.currentDb)
  const loading = useDbStore((s) => s.loading)

  const storeFetchDatabases = useDbStore((s) => s.fetchDatabases)
  const storeCreateDatabase = useDbStore((s) => s.createDatabase)
  const storeDeleteDatabase = useDbStore((s) => s.deleteDatabase)
  const storeResetAll = useDbStore((s) => s.resetAll)
  const storeSetCurrentDb = useDbStore((s) => s.setCurrentDb)

  const { showToast } = useToast()

  const lastErrorRef = useRef<{ message: string; at: number } | null>(null)

  const notifyError = useCallback(
    (message: string) => {
      const now = Date.now()
      const last = lastErrorRef.current
      if (last && last.message === message && now - last.at < ERROR_DEDUP_WINDOW_MS) {
        return
      }
      lastErrorRef.current = { message, at: now }
      showToast(message, 'error')
    },
    [showToast]
  )

  const fetchDatabases = useCallback(async () => {
    try {
      await storeFetchDatabases()
    } catch (err: unknown) {
      notifyError('Error al listar bases de datos: ' + errorMessage(err))
    }
  }, [storeFetchDatabases, notifyError])

  const createDatabase = useCallback(
    async (name: string) => {
      try {
        await storeCreateDatabase(name)
        showToast('Base de datos creada.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo crear: ' + errorMessage(err))
        throw err
      }
    },
    [storeCreateDatabase, notifyError, showToast]
  )

  const deleteDatabase = useCallback(
    async (name: string) => {
      try {
        await storeDeleteDatabase(name)
        showToast('Base de datos eliminada.', 'success')
      } catch (err: unknown) {
        notifyError('No se pudo eliminar: ' + errorMessage(err))
      }
    },
    [storeDeleteDatabase, notifyError, showToast]
  )

  const resetAll = useCallback(async () => {
    try {
      const result = await storeResetAll()
      showToast(
        'Programa reiniciado. Se eliminaron ' + result.removed + ' base(s) de datos.',
        'success'
      )
    } catch (err: unknown) {
      notifyError('No se pudo reiniciar: ' + errorMessage(err))
      throw err
    }
  }, [storeResetAll, notifyError, showToast])

  return {
    databases,
    currentDb,
    loading,
    fetchDatabases,
    createDatabase,
    deleteDatabase,
    resetAll,
    setCurrentDb: storeSetCurrentDb
  }
}
