import styled, { keyframes } from 'styled-components'
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react'
import { useToastStore, TOAST_DURATION_MS, TOAST_EXIT_MS } from '@/stores/toastStore'
import type { ToastType } from '@/stores/toastStore'

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(24px);
  }
  to {
    opacity: 1;
    transform: none;
  }
`

const slideOut = keyframes`
  from {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: translateX(24px);
  }
`

const progressDrain = keyframes`
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
`

const Container = styled.div`
  position: fixed;
  top: 56px;
  right: 18px;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
`

const ToastEl = styled.div<{ $type: ToastType; $leaving: boolean }>`
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px 15px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12), 0 1px 4px rgba(0, 0, 0, 0.06);
  pointer-events: auto;
  max-width: 380px;
  min-width: 280px;
  overflow: hidden;
  animation: ${({ $leaving }) => ($leaving ? slideOut : slideIn)}
    ${({ $leaving }) => ($leaving ? TOAST_EXIT_MS : 250)}ms ease forwards;

  > svg {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    margin-top: 1px;
    color: ${({ $type, theme }) =>
      $type === 'success' ? theme.ok : $type === 'error' ? theme.danger : theme.accent};
  }
`

const ToastMsg = styled.span`
  flex: 1;
  font-size: 12.5px;
  line-height: 1.45;
  color: ${({ theme }) => theme.text};
`

const ToastClose = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.textDim};
  width: 20px;
  height: 20px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.12s ease;

  svg {
    width: 14px;
    height: 14px;
  }

  &:hover {
    background: ${({ theme }) => theme.bgHover};
    color: ${({ theme }) => theme.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const ProgressTrack = styled.div<{ $leaving: boolean }>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: ${({ theme }) => theme.bgHover};
  opacity: ${({ $leaving }) => ($leaving ? 0 : 1)};
  transition: opacity 0.15s ease;
`

const ProgressBar = styled.div<{ $type: ToastType }>`
  height: 100%;
  width: 100%;
  background: ${({ $type, theme }) =>
    $type === 'success' ? theme.ok : $type === 'error' ? theme.danger : theme.accent};
  opacity: 0.65;
  animation: ${progressDrain} ${TOAST_DURATION_MS}ms linear forwards;
`

const iconMap = {
  success: CheckCircle,
  error: AlertTriangle,
  info: Info
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  return (
    <Container aria-live="polite">
      {toasts.map((t) => {
        const Icon = iconMap[t.type]
        return (
          <ToastEl
            key={t.id + '-' + (t.leaving ? 'out' : 'in')}
            $type={t.type}
            $leaving={t.leaving}
            role="status"
          >
            <Icon />
            <ToastMsg>{t.message}</ToastMsg>
            <ToastClose onClick={() => removeToast(t.id)} aria-label="Cerrar">
              <X />
            </ToastClose>
            <ProgressTrack $leaving={t.leaving} aria-hidden="true">
              <ProgressBar $type={t.type} />
            </ProgressTrack>
          </ToastEl>
        )
      })}
    </Container>
  )
}

