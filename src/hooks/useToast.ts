import { useCallback } from 'react'
import { useToastStore } from '@/stores/toastStore'
import type { ToastType } from '@/stores/toastStore'

export function useToast() {
  const { addToast, removeToast } = useToastStore()

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      addToast(message, type)
    },
    [addToast]
  )

  return { showToast, removeToast }
}
