import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { Minus, Plus } from 'lucide-react'
import { BuilderCard, BuilderTitle, BuilderDesc, Kbd } from './BuilderStyles'

const MIN_COLUMNS = 1
const MAX_COLUMNS = 200

function clampCount(n: number): number {
  return Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, n))
}

const Center = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 12px 0 4px;
`

const displayPop = keyframes`
  from { opacity: 0.35; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
`

const CountDisplay = styled.div`
  font-size: 44px;
  font-weight: 300;
  line-height: 1;
  color: ${({ theme }) => theme.accent};
  font-variant-numeric: tabular-nums;
  animation: ${displayPop} 0.18s ease;
`

const CountLabel = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
`

const Stepper = styled.div`
  display: flex;
  align-items: stretch;
  margin-top: 4px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  &:focus-within {
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentDim};
  }
`

const StepButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  background: ${({ theme }) => theme.bgElev2};
  border: none;
  color: ${({ theme }) => theme.textDim};
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
  svg {
    width: 17px;
    height: 17px;
  }
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.bgHover};
    color: ${({ theme }) => theme.accent};
  }
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.accentDim};
    color: ${({ theme }) => theme.accent};
  }
  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const StepDivider = styled.span`
  width: 1px;
  background: ${({ theme }) => theme.borderSoft};
`

const CountInput = styled.input`
  width: 96px;
  padding: 10px 4px;
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.accent};
  font-family: ${({ theme }) => theme.mono};
  font-size: 20px;
  font-weight: 600;
  text-align: center;
  user-select: text;
  &:focus {
    outline: none;
  }
`

const Hint = styled.p`
  margin: 0;
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
  text-align: center;
`

export function StepCount({
  value,
  onChange,
  onNext
}: {
  value: number
  onChange: (v: number) => void
  onNext: () => void
}) {
  const [draft, setDraft] = useState<string>(() =>
    value >= MIN_COLUMNS ? String(value) : ''
  )
  const inputRef = useRef<HTMLInputElement>(null)
  const stepRef = useRef<(delta: number) => void>(() => undefined)

  const commit = (next: number) => {
    const clamped = clampCount(next)
    setDraft(String(clamped))
    onChange(clamped)
  }

  const step = (delta: number) => {
    commit(value + delta)
  }
  stepRef.current = step

  useEffect(() => {
    if (value < MIN_COLUMNS) {
      setDraft(String(MIN_COLUMNS))
      onChange(MIN_COLUMNS)
    }
  }, [])

  useEffect(() => {
    if (value < MIN_COLUMNS) return
    setDraft((prev) => {
      if (prev === '') return prev
      const parsed = parseInt(prev, 10)
      if (!isNaN(parsed) && clampCount(parsed) === value) return prev
      return String(value)
    })
  }, [value])

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (document.activeElement !== el) return
      e.preventDefault()
      stepRef.current(e.deltaY < 0 ? 1 : -1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, 3)
    if (raw === '') {
      setDraft('')
      return
    }
    const clamped = clampCount(parseInt(raw, 10))
    setDraft(String(clamped))
    onChange(clamped)
  }

  const handleBlur = () => {
    const parsed = parseInt(draft, 10)
    if (draft === '' || isNaN(parsed)) {
      setDraft(String(value))
      return
    }
    setDraft(String(clampCount(parsed)))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      step(-1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      onNext()
    }
  }

  return (
    <BuilderCard>
      <BuilderTitle>Paso 2: Numero de columnas</BuilderTitle>
      <BuilderDesc>
        Define cuantas columnas tendra tu tabla. Usa los botones, las flechas del teclado o la
        rueda del mouse para ajustar el valor.
      </BuilderDesc>
      <Center>
        <CountDisplay key={value}>{value}</CountDisplay>
        <CountLabel>{value === 1 ? 'columna' : 'columnas'}</CountLabel>
        <Stepper>
          <StepButton
            type="button"
            onClick={() => step(-1)}
            disabled={value <= MIN_COLUMNS}
            aria-label="Disminuir columnas"
          >
            <Minus />
          </StepButton>
          <StepDivider />
          <CountInput
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            value={draft}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            aria-label="Numero de columnas"
            autoFocus
          />
          <StepDivider />
          <StepButton
            type="button"
            onClick={() => step(1)}
            disabled={value >= MAX_COLUMNS}
            aria-label="Aumentar columnas"
          >
            <Plus />
          </StepButton>
        </Stepper>
        <Hint>
          Usa <Kbd>↑</Kbd> <Kbd>↓</Kbd> o escribe un numero entre {MIN_COLUMNS} y {MAX_COLUMNS}.
          Presiona <Kbd>Enter</Kbd> para continuar
        </Hint>
      </Center>
    </BuilderCard>
  )
}
