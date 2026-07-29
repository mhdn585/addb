import { create } from 'zustand'

export type ToastType = 'info' | 'success' | 'error'

export const TOAST_DURATION_MS = 3000
export const TOAST_EXIT_MS = 220

const MAX_TOASTS = 5

interface ToastItem {
  id: number
  message: string
  type: ToastType
  leaving: boolean
}

interface ToastState {
  toasts: ToastItem[]
  nextId: number
  addToast: (message: string, type?: ToastType) => void
  removeToast: (id: number) => void
}

const timers = new Map<number, ReturnType<typeof setTimeout>>()

function clearTimer(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    clearTimeout(timer)
    timers.delete(id)
  }
}

export const useToastStore = create<ToastState>((set, get) => {
  const beginExit = (id: number) => {
    const active = get().toasts.some((t) => t.id === id && !t.leaving)
    if (!active) return
    set((state) => ({
      toasts: state.toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t))
    }))
    clearTimer(id)
    timers.set(
      id,
      setTimeout(() => {
        clearTimer(id)
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
      }, TOAST_EXIT_MS)
    )
  }

  const scheduleLife = (id: number) => {
    clearTimer(id)
    timers.set(
      id,
      setTimeout(() => beginExit(id), TOAST_DURATION_MS)
    )
  }

  return {
    toasts: [],
    nextId: 1,
    addToast: (message, type = 'info') => {
      const state = get()
      const existing = state.toasts.find(
        (t) => t.message === message && t.type === type
      )
      if (existing) {
        if (existing.leaving) {
          set((prev) => ({
            toasts: prev.toasts.map((t) =>
              t.id === existing.id ? { ...t, leaving: false } : t
            )
          }))
        }
        scheduleLife(existing.id)
        return
      }
      const id = state.nextId
      const toast: ToastItem = { id, message, type, leaving: false }
      let toasts = state.toasts
      if (toasts.length >= MAX_TOASTS) {
        clearTimer(toasts[0].id)
        toasts = toasts.slice(1)
      }
      set({ toasts: [...toasts, toast], nextId: id + 1 })
      scheduleLife(id)
    },
    removeToast: (id) => beginExit(id)
  }
})
