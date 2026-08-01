import { useState, useRef, useEffect, useCallback } from 'react'
import styled from 'styled-components'
import { Button } from '@/styles/components/Button'
import { Input } from '@/styles/components/Input'
import { clientValidate } from '@/utils/validation'
import { COLUMN_TYPES } from '@/utils/constants'
import { focusNextField } from '@/hooks/useEnterNavigation'
import type { ColumnMeta } from '@/types/table'
import type { RowData } from '@/types/record'

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const FieldLabel = styled.label`
  font-size: 11.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.textDim};
  display: flex;
  align-items: center;
  gap: 6px;
`

const FieldType = styled.span`
  font-size: 10px;
  font-weight: 400;
  color: ${({ theme }) => theme.textDim};
  opacity: 0.6;
  text-transform: uppercase;
`

const FieldError = styled.p`
  margin: 0;
  font-size: 11px;
  color: ${({ theme }) => theme.danger};
`

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.borderSoft};
`

interface FormErrors {
  [colName: string]: string
}

export function RecordForm({
  columns,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel
}: {
  columns: ColumnMeta[]
  initialValues: RowData | null
  submitLabel: string
  onSubmit: (data: RowData) => Promise<void>
  onCancel: () => void
}) {
  const [values, setValues] = useState<RowData>(() => {
    const initial: RowData = {}
    if (initialValues) {
      columns.forEach((c) => {
        initial[c.col_name] = initialValues[c.col_name] ?? ''
      })
    } else {
      columns.forEach((c) => {
        initial[c.col_name] = ''
      })
    }
    return initial
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const firstRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    firstRef.current?.focus()
  }, [])

  const validate = useCallback((): boolean => {
    const errs: FormErrors = {}
    columns.forEach((c) => {
      const v = clientValidate(String(values[c.col_name] ?? ''), c.col_type)
      if (!v.ok) {
        errs[c.col_name] = v.error
      }
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }, [columns, values])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (e.key !== 'Enter') return
      const target = e.target as HTMLElement
      const tag = target.tagName
      if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') return
      if (tag === 'TEXTAREA') return
      if (e.nativeEvent.isComposing) return
      e.preventDefault()
      const moved = focusNextField(target, formRef.current)
      if (!moved) {
        formRef.current?.requestSubmit()
      }
    },
    []
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!validate()) return
      setSubmitting(true)
      try {
        await onSubmit(values)
      } finally {
        setSubmitting(false)
      }
    },
    [validate, onSubmit, values]
  )

  const setVal = useCallback((col: string, val: string) => {
    setValues((prev) => ({ ...prev, [col]: val }))
    setErrors((prev) => {
      if (!prev[col]) return prev
      const copy = { ...prev }
      delete copy[col]
      return copy
    })
  }, [])

  return (
    <Form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      {columns.map((c, i) => (
        <FieldWrap key={c.col_name}>
          <FieldLabel htmlFor={`field-${c.col_name}`}>
            {c.col_name}
            <FieldType>{COLUMN_TYPES[c.col_type] || c.col_type}</FieldType>
          </FieldLabel>
          <Input
            ref={i === 0 ? firstRef : undefined}
            id={`field-${c.col_name}`}
            value={String(values[c.col_name] ?? '')}
            onChange={(e) => setVal(c.col_name, e.target.value)}
            $error={!!errors[c.col_name]}
            placeholder={COLUMN_TYPES[c.col_type] || c.col_type}
            autoComplete="off"
            spellCheck="false"
          />
          {errors[c.col_name] && <FieldError>{errors[c.col_name]}</FieldError>}
        </FieldWrap>
      ))}
      <FormActions>
        <Button type="button" $variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" $variant="primary" disabled={submitting}>
          {submitting ? 'Guardando...' : submitLabel}
        </Button>
      </FormActions>
    </Form>
  )
}
