import { useState } from 'react'
import styled from 'styled-components'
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
border: 1px solid rgba(241, 76, 76, 0.35);
border-radius: 4px;
padding: 6px 12px;
cursor: pointer;
font-weight: 500;
white-space: nowrap;
transition: background 0.15s, border-color 0.15s, color 0.15s;
svg { flex-shrink: 0; transition: transform 0.35s cubic-bezier(0.34, 1.2, 0.64, 1); }
&:hover {
background: ${({ theme }) => theme.dangerDim};
border-color: ${({ theme }) => theme.danger};
color: ${({ theme }) => theme.dangerHover};
svg { transform: rotate(-180deg); }
}
&:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; outline-offset: 1px; }
`

const Body = styled.div`display: flex; flex-direction: column; gap: 13px;`
const WarnPanel = styled.div`
display: flex;
gap: 12px;
align-items: flex-start;
padding: 13px 14px;
border: 1px solid rgba(241, 76, 76, 0.35);
background: ${({ theme }) => theme.dangerDim};
border-radius: 6px;
box-shadow: inset 0 0 18px rgba(241, 76, 76, 0.05);
svg { color: ${({ theme }) => theme.danger}; flex-shrink: 0; margin-top: 1px; }
p { margin: 0; font-size: 12px; line-height: 1.65; color: ${({ theme }) => theme.text}; }
b { color: ${({ theme }) => theme.dangerHover}; }
`
const ConfirmLabel = styled.label`
font-size: 11px;
line-height: 1.6;
color: ${({ theme }) => theme.textDim};
b {
color: ${({ theme }) => theme.text};
font-family: ${({ theme }) => theme.mono};
font-weight: 600;
background: ${({ theme }) => theme.bg};
border: 1px solid ${({ theme }) => theme.borderSoft};
border-radius: 3px;
padding: 1px 6px;
}
`
const ConfirmField = styled.div`position: relative;`
const ConfirmInput = styled.input<{ $ok: boolean }>`
width: 100%;
background: ${({ theme }) => theme.bg};
color: ${({ theme }) => theme.text};
border: 1px solid ${({ $ok, theme }) => ($ok ? theme.ok : theme.border)};
border-radius: 4px;
padding: 8px 34px 8px 10px;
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
box-shadow: 0 0 0 2px ${({ $ok, theme }) => ($ok ? 'rgba(78, 201, 176, 0.15)' : theme.accentDim)};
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
const Actions = styled.div`margin-top: 2px; display: flex; justify-content: flex-end; gap: 8px;`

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
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <path d="M2 7a5 5 0 1 0 1.5-3.6M2 1.5V4h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Restablecer
      </Trigger>

      <ModalDialog open={open} title="Restablecer programa" onClose={closeReset}>
        <Body>
          <WarnPanel>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 3L2.5 20h19L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M12 9.5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="12" cy="17.2" r="1" fill="currentColor" />
            </svg>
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
              <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
                <path d="M2 6.5L4.8 9L10 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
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
