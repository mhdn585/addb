import { useEffect } from 'react'
import { useUiStore } from '@/stores/uiStore'
import { useTableStore } from '@/stores/tableStore'

export function useKeyboard(handlers: {
  onEditRow?: () => void
  onDeleteRow?: () => void
}) {
  const { modal, closeModal, tableMenuOpen, closeTableMenu } = useUiStore()
  const selectedRowId = useTableStore((s) => s.selectedRowId)
  const currentTable = useTableStore((s) => s.currentTable)
  const currentPane = useUiStore((s) => s.currentPane)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (tableMenuOpen) { closeTableMenu(); return }
        if (modal.open) { closeModal(); return }
        return
      }

      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select')) return
      if (modal.open) return
      if (!currentTable || currentPane !== 'table') return
      if (selectedRowId == null) return

      if (e.key === 'F2') {
        e.preventDefault()
        handlers.onEditRow?.()
      } else if (e.key === 'Delete') {
        e.preventDefault()
        handlers.onDeleteRow?.()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [modal, tableMenuOpen, closeTableMenu, closeModal, currentTable, currentPane, selectedRowId, handlers])
}
