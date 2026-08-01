import styled from 'styled-components'
import { Check } from 'lucide-react'
import { Input, Field, FieldLabel, FieldHint, FieldError } from '@/styles/components/Input'
import { Badge } from '@/styles/components/Misc'
import { BuilderCard, BuilderTitle, BuilderDesc, Kbd } from './BuilderStyles'
import { tableNameIssue } from '@/utils/validation'

const NameInput = styled(Input)`
  font-family: ${({ theme }) => theme.mono};
  font-size: 14px;
  padding-right: 40px;
`

const InputWrap = styled.div`
  position: relative;
`

const ValidIcon = styled.span<{ $show: boolean }>`
  position: absolute;
  right: 12px;
  top: 50%;
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.ok};
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transform: translateY(-50%) scale(${({ $show }) => ($show ? 1 : 0.5)});
  transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  pointer-events: none;
  svg {
    width: 16px;
    height: 16px;
  }
`

function nameError(name: string): string | null {
  if (!name.trim()) return null
  return tableNameIssue(name)
}

export function StepName({
  value,
  onChange,
  onNext
}: {
  value: string
  onChange: (v: string) => void
  onNext: () => void
}) {
  const trimmed = value.trim()
  const isEmpty = trimmed.length === 0
  const error = nameError(value)
  const isValid = !isEmpty && !error

  return (
    <BuilderCard>
      <BuilderTitle>Paso 1: Nombre de la tabla</BuilderTitle>
      <BuilderDesc>
        Elige un nombre descriptivo para tu tabla. Puedes usar espacios, acentos y simbolos.
      </BuilderDesc>
      <Field>
        <FieldLabel htmlFor="table-name">
          Nombre
          {isEmpty ? (
            <Badge>Obligatorio</Badge>
          ) : isValid ? (
            <Badge $variant="accent">Valido</Badge>
          ) : (
            <Badge $variant="danger">Invalido</Badge>
          )}
        </FieldLabel>
        <InputWrap>
          <NameInput
            id="table-name"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isValid) onNext()
            }}
            placeholder="ej: Ventas 2026"
            autoComplete="off"
            spellCheck={false}
            maxLength={120}
            autoFocus
            $error={!!error}
            aria-invalid={!!error}
            aria-describedby={error ? 'table-name-error' : 'table-name-hint'}
          />
          <ValidIcon $show={isValid}>
            <Check size={16} strokeWidth={3} />
          </ValidIcon>
        </InputWrap>
        {error ? (
          <FieldError id="table-name-error">{error}</FieldError>
        ) : (
          <FieldHint id="table-name-hint">
            Puedes usar letras, numeros, espacios y simbolos. Presiona <Kbd>Enter</Kbd> para
            continuar
          </FieldHint>
        )}
      </Field>
    </BuilderCard>
  )
}
