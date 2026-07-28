import { useEffect, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import { useUiStore } from '@/stores/uiStore'
import { Button } from '@/styles/components/Button'

const overlayIn = keyframes`from { opacity: 0; } to { opacity: 1; }`
const cardIn = keyframes`from { opacity: 0; transform: translateY(10px) scale(0.97); } to { opacity: 1; transform: none; }`
const accentSweep = keyframes`from { background-position: 100% 0; } to { background-position: 0% 0; }`

const Overlay = styled.div`
position: fixed;
inset: 0;
background: rgba(0, 0, 0, 0.6);
backdrop-filter: blur(2px);
display: flex;
align-items: center;
justify-content: center;
z-index: 100;
animation: ${overlayIn} 0.16s ease;
`

const BaseCard = styled.div`
position: relative;
background: ${({ theme }) => theme.bgElev};
border: 1px solid ${({ theme }) => theme.border};
border-radius: 8px;
box-shadow: 0 16px 48px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(78, 161, 243, 0.08);
animation: ${cardIn} 0.2s cubic-bezier(0.34, 1.3, 0.64, 1);
overflow: hidden;
&::before {
content: '';
position: absolute;
top: 0;
left: 0;
right: 0;
height: 2px;
background: linear-gradient(90deg, ${({ theme }) => theme.accent} 0%, ${({ theme }) => theme.accentHover} 50%, ${({ theme }) => theme.accent} 100%);
background-size: 200% 100%;
animation: ${accentSweep} 1.1s ease-out;
pointer-events: none;
}
`

const ModalCard = styled(BaseCard)`
padding: 20px 22px;
min-width: 360px;
max-width: 520px;
h2 { margin: 0 0 12px 0; font-size: 15px; font-weight: 600; }
input {
background: ${({ theme }) => theme.bg};
color: ${({ theme }) => theme.text};
border: 1px solid ${({ theme }) => theme.border};
border-radius: 4px;
padding: 8px 10px;
width: 100%;
font-family: ${({ theme }) => theme.mono};
font-size: 13px;
user-select: text;
}
input:focus { outline: none; border-color: ${({ theme }) => theme.accent}; }
label { display: block; color: ${({ theme }) => theme.textDim}; margin-bottom: 4px; }
`
const FormField = styled.div`margin-bottom: 12px;`
const ModalActions = styled.div`margin-top: 16px; display: flex; justify-content: flex-end; gap: 8px;`
const ModalBody = styled.div`.form-field { margin-bottom: 12px; }`

export function Modal() {
  const { modal, closeModal } = useUiStore()
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (modal.open) {
      const timer = setTimeout(() => {
        const input = cardRef.current?.querySelector('input')
        if (input) {
          input.focus()
          input.select()
        }
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [modal.open, modal.body])

  if (!modal.open) return null

  return (
    <Overlay onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}>
      <ModalCard ref={cardRef} role="dialog" aria-modal="true">
        <h2>{modal.title}</h2>
        <ModalBody dangerouslySetInnerHTML={{ __html: modal.body }} />
        <ModalActions>
          {modal.actions.map((action, i) => (
            <Button key={i} $variant={action.variant} onClick={action.onClick}>
              {action.label}
            </Button>
          ))}
        </ModalActions>
      </ModalCard>
    </Overlay>
  )
}

const DialogCard = styled(BaseCard)<{ $wide?: boolean }>`
display: flex;
flex-direction: column;
min-width: ${({ $wide }) => ($wide ? '480px' : '380px')};
max-width: ${({ $wide }) => ($wide ? '680px' : '520px')};
width: ${({ $wide }) => ($wide ? '680px' : 'auto')};
max-height: 82vh;
&:focus { outline: none; }
`
const DialogHeader = styled.div`
display: flex;
align-items: center;
justify-content: space-between;
gap: 16px;
padding: 16px 20px 13px;
border-bottom: 1px solid ${({ theme }) => theme.borderSoft};
flex-shrink: 0;
`
const DialogTitle = styled.h2`
margin: 0;
font-size: 15px;
font-weight: 600;
letter-spacing: -0.2px;
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
min-width: 0;
`
const DialogClose = styled.button`
display: flex;
align-items: center;
justify-content: center;
width: 26px;
height: 26px;
background: transparent;
border: none;
border-radius: 4px;
color: ${({ theme }) => theme.textDim};
cursor: pointer;
flex-shrink: 0;
transition: background 0.15s, color 0.15s, transform 0.12s;
&:hover { background: ${({ theme }) => theme.bgHover}; color: ${({ theme }) => theme.text}; }
&:active { transform: scale(0.9); }
&:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; outline-offset: 1px; }
`
const DialogBody = styled.div`
padding: 18px 20px 20px;
overflow-y: auto;
overscroll-behavior: contain;
flex: 1;
min-height: 0;
`

const FOCUSABLE_SELECTOR =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)'

export function ModalDialog({
  open,
  title,
  onClose,
  children,
  wide
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
}) {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const timer = setTimeout(() => {
      const card = cardRef.current
      if (!card) return
      const firstField = card.querySelector<HTMLElement>('input, select, textarea')
      if (firstField) {
        firstField.focus()
        if (firstField instanceof HTMLInputElement) firstField.select()
      } else {
        card.focus()
      }
    }, 40)

    return () => clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
        return
      }

      if (e.key === 'Tab') {
        const card = cardRef.current
        if (!card) return
        const focusables = Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        if (focusables.length === 0) {
          e.preventDefault()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement as HTMLElement | null

        if (e.shiftKey) {
          if (active === first || active === card) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (active === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [open, onClose])

  if (!open) return null

  return (
    <Overlay
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <DialogCard ref={cardRef} role="dialog" aria-modal="true" aria-label={title} $wide={wide} tabIndex={-1}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogClose onClick={onClose} aria-label="Cerrar" title="Cerrar (Esc)">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </DialogClose>
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
      </DialogCard>
    </Overlay>
  )
}
