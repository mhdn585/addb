import { create } from 'zustand'

export type ToastType = 'info' | 'success' | 'error'

interface ToastItem {
  id: number
  message: string
  type: ToastType
}

interface ToastState {
  toasts: ToastItem[]
  nextId: number
  addToast: (message: string, type?: ToastType) => void
  removeToast: (id: number) => void
}

const MAX_TOASTS = 5

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  nextId: 1,

  addToast: (message, type = 'info') =>
    set((state) => {
      const exists = state.toasts.some(
        (t) => t.message === message && t.type === type
      )

      if (exists) {
        return state
      }

      const id = state.nextId
      const newToast: ToastItem = { id, message, type }

      const toasts =
        state.toasts.length >= MAX_TOASTS
          ? [...state.toasts.slice(1), newToast]
          : [...state.toasts, newToast]

      return { toasts, nextId: id + 1 }
    }),

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }))
}))
