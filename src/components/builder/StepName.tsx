import styled from 'styled-components'
import { Check } from 'lucide-react'
import { Input, Field, FieldLabel, FieldHint, FieldError } from '@/styles/components/Input'
import { Badge } from '@/styles/components/Misc'
import { BuilderCard, BuilderTitle, BuilderDesc, Kbd } from './BuilderStyles'
import { IDENT_RE } from '@/utils/constants'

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
  const t = name.trim()
  if (!t) return null
  if (IDENT_RE.test(t)) return null
  if (/^[0-9]/.test(t)) return 'El nombre debe empezar con una letra o guion bajo.'
  return 'Solo se permiten letras, numeros y guion bajo, sin espacios.'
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
        Elige un nombre descriptivo para tu tabla. Usa letras, numeros o guion bajo.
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
            placeholder="ej: clientes"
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
            Presiona <Kbd>Enter</Kbd> para continuar
          </FieldHint>
        )}
      </Field>
    </BuilderCard>
  )
}
