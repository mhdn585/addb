import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import styled from 'styled-components'
import {
  BuilderFieldHead,
  BuilderFieldLabel,
  BuilderHint,
  BuilderNote,
  BuilderInput,
  Kbd
} from './BuilderStyles'
import { useBuilderStore } from '@/stores/builderStore'
import { useToast } from '@/hooks/useToast'

const CountInput = styled(BuilderInput)`
  max-width: 150px;
`

export function StepCount({ onNext }: { onNext: () => void }) {
  const { colCount, setColCount, setStep, step } = useBuilderStore()
  const { showToast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    if (step === 'count') {
      setInputValue(colCount > 0 ? String(colCount) : '')
      inputRef.current?.focus()
    }
  }, [step, colCount])

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setInputValue(val)
    if (val === '') {
      setColCount(0)
    } else {
      const parsed = parseInt(val, 10)
      if (!isNaN(parsed)) {
        setColCount(parsed)
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const n = colCount
      if (Number.isNaN(n) || n < 1) {
        showToast('Cantidad invalida. Debe ser al menos 1 columna.', 'error')
        return
      }
      if (n > 100) {
        showToast('Maximo 100 columnas.', 'error')
        return
      }
      setStep('cols')
      onNext()
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const newVal = Math.min(100, colCount + 1)
      setColCount(newVal)
      setInputValue(String(newVal))
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const newVal = Math.max(0, colCount - 1)
      setColCount(newVal)
      setInputValue(String(newVal))
    }
  }

  return (
    <div>
      <BuilderFieldHead>
        <BuilderFieldLabel>Cantidad de columnas</BuilderFieldLabel>
        <BuilderHint>
          Presiona <Kbd>Enter</Kbd> para generar los campos
        </BuilderHint>
      </BuilderFieldHead>
      <CountInput
        ref={inputRef}
        type="number"
        min={0}
        max={100}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="ingrese el numero de columnas"
        autoComplete="off"
        spellCheck="false"
      />
      <BuilderNote>Entre 1 y 100 columnas.</BuilderNote>
    </div>
  )
}
