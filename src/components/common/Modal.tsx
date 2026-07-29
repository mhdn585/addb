import { useEffect, useRef, type ReactNode } from 'react'
import styled from 'styled-components'
import { X } from 'lucide-react'
import { useUiStore } from '@/stores/uiStore'
import { Button } from '@/styles/components/Button'

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  animation: fadeIn 0.15s ease;

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`

const Dialog = styled.div`
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18), 0 2px 8px rgba(0, 0, 0, 0.08);
  width: 90%;
  max-width: 460px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.18s ease;

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
`

const DialogHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  flex-shrink: 0;
`

const DialogTitle = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const CloseBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.textDim};
  width: 28px;
  height: 28px;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.12s ease;

  svg { width: 18px; height: 18px; }

  &:hover {
    background: ${({ theme }) => theme.bgHover};
    color: ${({ theme }) => theme.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const DialogBody = styled.div`
  padding: 0 20px 16px;
  overflow-y: auto;
  flex: 1;
`

const DialogFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px 16px;
  flex-shrink: 0;
`

const BodyHtml = styled.div`
  font-size: 13px;
  line-height: 1.6;
  color: ${({ theme }) => theme.textDim};
  b { color: ${({ theme }) => theme.text}; }
`

export function Modal() {
  const modal = useUiStore((s) => s.modal)
  const closeModal = useUiStore((s) => s.closeModal)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!modal.open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [modal.open, closeModal])

  if (!modal.open) return null

  return (
    <Overlay ref={overlayRef} onClick={(e) => { if (e.target === overlayRef.current) closeModal() }}>
      <Dialog role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <DialogHeader>
          <DialogTitle id="modal-title">{modal.title}</DialogTitle>
          <CloseBtn onClick={closeModal} aria-label="Cerrar">
            <X />
          </CloseBtn>
        </DialogHeader>
        <DialogBody>
          <BodyHtml dangerouslySetInnerHTML={{ __html: modal.body }} />
        </DialogBody>
        <DialogFooter>
          {modal.actions.map((action, i) => (
            <Button key={i} $variant={action.variant || 'default'} onClick={action.onClick}>
              {action.label}
            </Button>
          ))}
          {modal.actions.length === 0 && (
            <Button onClick={closeModal}>Cerrar</Button>
          )}
        </DialogFooter>
      </Dialog>
    </Overlay>
  )
}

interface ModalDialogProps {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
}

export function ModalDialog({ open, title, children, onClose }: ModalDialogProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <Overlay ref={overlayRef} onClick={(e) => { if (e.target === overlayRef.current) onClose() }}>
      <Dialog role="dialog" aria-modal="true" aria-labelledby="modal-dialog-title">
        <DialogHeader>
          <DialogTitle id="modal-dialog-title">{title}</DialogTitle>
          <CloseBtn onClick={onClose} aria-label="Cerrar">
            <X />
          </CloseBtn>
        </DialogHeader>
        <DialogBody>
          {children}
        </DialogBody>
      </Dialog>
    </Overlay>
  )
}
