import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import styled from 'styled-components'
import {
  BuilderInput,
  BuilderFieldHead,
  BuilderFieldLabel,
  BuilderHint,
  Kbd
} from './BuilderStyles'
import { useBuilderStore } from '@/stores/builderStore'
import { IDENT_RE } from '@/utils/constants'
import { useToast } from '@/hooks/useToast'

const StatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 9px;
  min-height: 16px;
`

const StatusDot = styled.span<{ $state: 'empty' | 'valid' | 'invalid' }>`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
  opacity: ${({ $state }) => ($state === 'empty' ? 0 : 1)};
  transform: ${({ $state }) => ($state === 'empty' ? 'scale(0.4)' : 'scale(1)')};
  background: ${({ $state, theme }) => ($state === 'valid' ? theme.ok : theme.danger)};
  box-shadow: ${({ $state, theme }) =>
    $state === 'valid'
      ? `0 0 6px ${theme.ok}`
      : $state === 'invalid'
        ? `0 0 6px ${theme.danger}`
        : 'none'};
  transition: opacity 0.2s, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
    background 0.2s, box-shadow 0.2s;
`

const StatusText = styled.span<{ $state: 'empty' | 'valid' | 'invalid' }>`
  font-size: 11px;
  line-height: 1.45;
  color: ${({ $state, theme }) =>
    $state === 'valid' ? theme.ok : $state === 'invalid' ? theme.dangerHover : theme.textDim};
  transition: color 0.2s;
`

const NAME_RULE = 'Solo letras, numeros y guion bajo; debe iniciar con letra o guion bajo.'

export function StepName({ onNext }: { onNext: () => void }) {
  const { tableName, setTableName, setStep, step } = useBuilderStore()
  const { showToast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (step === 'name') {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [step])

  const trimmed = tableName.trim()
  const validity: 'empty' | 'valid' | 'invalid' =
    trimmed === '' ? 'empty' : IDENT_RE.test(trimmed) ? 'valid' : 'invalid'

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const name = tableName.trim()
    if (!name || !IDENT_RE.test(name)) {
      showToast(
        'Nombre de tabla invalido. Debe iniciar con letra o _ y contener solo letras, numeros o guion bajo.',
        'error'
      )
      return
    }
    setTableName(name)
    setStep('count')
    onNext()
  }

  return (
    <div>
      <BuilderFieldHead>
        <BuilderFieldLabel>Nombre de la tabla</BuilderFieldLabel>
        <BuilderHint>
          Escribe el nombre y presiona <Kbd>Enter</Kbd>
        </BuilderHint>
      </BuilderFieldHead>
      <BuilderInput
        ref={inputRef}
        value={tableName}
        onChange={(e) => setTableName(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="ej. clientes"
        autoComplete="off"
        spellCheck="false"
        maxLength={64}
      />
      <StatusRow>
        <StatusDot $state={validity} />
        <StatusText $state={validity}>
          {validity === 'valid' ? 'Nombre valido. Presiona Enter para continuar.' : NAME_RULE}
        </StatusText>
      </StatusRow>
    </div>
  )
}
