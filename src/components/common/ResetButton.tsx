import { useState } from 'react'
import styled from 'styled-components'
import { RefreshCw, AlertTriangle, Check } from 'lucide-react'
import { Button } from '@/styles/components/Button'
import { ModalDialog } from '@/components/common/Modal'
import { useDb } from '@/hooks/useDb'

const RESET_WORD = 'RESET'

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: transparent;
  color: ${({ theme }) => theme.danger};
  border: 1px solid rgba(217, 48, 37, 0.3);
  border-radius: 6px;
  padding: 7px 13px;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.15s ease;

  svg { width: 15px; height: 15px; flex-shrink: 0; }

  &:hover {
    background: ${({ theme }) => theme.dangerDim};
    border-color: ${({ theme }) => theme.danger};
    color: ${({ theme }) => theme.dangerHover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 1px;
  }
`

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

const WarnPanel = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  border: 1px solid rgba(217, 48, 37, 0.3);
  background: ${({ theme }) => theme.dangerDim};
  border-radius: 8px;

  svg { color: ${({ theme }) => theme.danger}; flex-shrink: 0; margin-top: 1px; width: 20px; height: 20px; }
  p { margin: 0; font-size: 12.5px; line-height: 1.6; color: ${({ theme }) => theme.text}; }
  b { color: ${({ theme }) => theme.dangerHover}; }
`

const ConfirmLabel = styled.label`
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.textDim};
  b {
    color: ${({ theme }) => theme.text};
    font-weight: 600;
    background: ${({ theme }) => theme.bgHover};
    border-radius: 3px;
    padding: 1px 6px;
  }
`

const ConfirmField = styled.div`
  position: relative;
`

const ConfirmInput = styled.input<{ $ok: boolean }>`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ $ok, theme }) => ($ok ? theme.ok : theme.border)};
  border-radius: 6px;
  padding: 8px 36px 8px 12px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 13px;
  letter-spacing: 1px;
  text-transform: uppercase;
  user-select: text;
  transition: border-color 0.15s, box-shadow 0.15s;

  &::placeholder { color: ${({ theme }) => theme.textDim}; opacity: 0.5; text-transform: none; letter-spacing: 0; }

  &:focus {
    outline: none;
    border-color: ${({ $ok, theme }) => ($ok ? theme.ok : theme.accent)};
    box-shadow: 0 0 0 3px ${({ $ok, theme }) => ($ok ? 'rgba(30,142,62,0.12)' : theme.accentDim)};
  }
`

const ConfirmCheck = styled.span<{ $ok: boolean }>`
  position: absolute;
  right: 10px;
  top: 50%;
  display: flex;
  color: ${({ theme }) => theme.ok};
  opacity: ${({ $ok }) => ($ok ? 1 : 0)};
  transform: translateY(-50%) scale(${({ $ok }) => ($ok ? 1 : 0.4)});
  transition: opacity 0.2s, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  pointer-events: none;
`

const Actions = styled.div`
  margin-top: 2px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`

export function ResetButton() {
  const { resetAll } = useDb()
  const [open, setOpen] = useState(false)
  const [word, setWord] = useState('')
  const [resetting, setResetting] = useState(false)

  const confirmed = word.trim().toUpperCase() === RESET_WORD

  const openReset = () => {
    setWord('')
    setOpen(true)
  }

  const closeReset = () => {
    if (resetting) return
    setOpen(false)
  }

  const handleReset = async () => {
    if (!confirmed || resetting) return
    setResetting(true)
    try {
      await resetAll()
      setOpen(false)
      setWord('')
    } catch {
      setWord('')
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <Trigger onClick={openReset} title="Restablecer el programa">
        <RefreshCw />
        Restablecer
      </Trigger>

      <ModalDialog open={open} title="Restablecer programa" onClose={closeReset}>
        <Body>
          <WarnPanel>
            <AlertTriangle />
            <p>
              Esta accion eliminara <b>todas las bases de datos</b> del programa, con sus tablas y
              registros, y dejara la aplicacion completamente de cero. Los datos{' '}
              <b>no se pueden recuperar</b>.
            </p>
          </WarnPanel>
          <ConfirmLabel htmlFor="reset-confirm-input">
            Escribe <b>{RESET_WORD}</b> para habilitar el boton:
          </ConfirmLabel>
          <ConfirmField>
            <ConfirmInput
              id="reset-confirm-input"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && confirmed) handleReset()
              }}
              placeholder={RESET_WORD}
              autoComplete="off"
              spellCheck="false"
              $ok={confirmed}
              autoFocus
            />
            <ConfirmCheck $ok={confirmed}>
              <Check size={14} strokeWidth={3} />
            </ConfirmCheck>
          </ConfirmField>
          <Actions>
            <Button $variant="ghost" onClick={closeReset} disabled={resetting}>
              Cancelar
            </Button>
            <Button $variant="danger" onClick={handleReset} disabled={!confirmed || resetting}>
              {resetting ? 'Eliminando...' : 'Eliminar todo'}
            </Button>
          </Actions>
        </Body>
      </ModalDialog>
    </>
  )
}
