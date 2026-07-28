import { useCallback } from 'react'
import { useUiStore } from '@/stores/uiStore'

export function useModal() {
  const { modal, openModal, closeModal } = useUiStore()

  const confirm = useCallback(
    (title: string, body: string, onConfirm: () => void) => {
      openModal(title, body, [
        { label: 'Cancelar', variant: 'ghost', onClick: closeModal },
        { label: 'Eliminar', variant: 'danger', onClick: onConfirm }
      ])
    },
    [openModal, closeModal]
  )

  return { modal, openModal, closeModal, confirm }
}
