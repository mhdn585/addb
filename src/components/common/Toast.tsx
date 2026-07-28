import { useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import { useToastStore } from '@/stores/toastStore'
import type { ToastType } from '@/stores/toastStore'

const toastIn = keyframes`
  from { opacity: 0; transform: translate(-50%, 8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
`

const ToastEl = styled.div<{ $type: ToastType }>`
  position: fixed;
  bottom: 36px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ theme }) => theme.bgElev2};
  border: 1px solid ${({ theme, $type }) => {
    if ($type === 'error') return theme.danger
    if ($type === 'success') return theme.ok
    return theme.accent
  }};
  color: ${({ theme, $type }) => {
    if ($type === 'error') return theme.dangerHover
    if ($type === 'success') return theme.ok
    return theme.text
  }};
  padding: 10px 18px;
  border-radius: 6px;
  z-index: 200;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  animation: ${toastIn} 0.2s ease;
`

function ToastItem({ id, message, type }: { id: number; message: string; type: ToastType }) {
  const removeToast = useToastStore((s) => s.removeToast)

  useEffect(() => {
    const timer = setTimeout(() => removeToast(id), 3200)
    return () => clearTimeout(timer)
  }, [id, removeToast])

  return <ToastEl $type={type} role="status">{message}</ToastEl>
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)

  return (
    <>
      {toasts.map((t) => (
        <ToastItem key={t.id} id={t.id} message={t.message} type={t.type} />
      ))}
    </>
  )
}
