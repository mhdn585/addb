import { useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Button } from '@/styles/components/Button'
import { COLUMN_TYPES } from '@/utils/constants'
import { clientValidate } from '@/utils/validation'
import { formatValue } from '@/utils/format'
import type { ColumnMeta, ColumnType } from '@/types/table'
import type { RowData } from '@/types/record'

const fieldIn = keyframes`from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; }`
const errorIn = keyframes`from { opacity: 0; transform: translateY(-3px); } to { opacity: 1; transform: none; }`

const FormEl = styled.form`display: flex; flex-direction: column; min-width: 0;`
const FieldsList = styled.div`display: flex; flex-direction: column; gap: 8px;`

const FieldRow = styled.div<{ $error?: boolean; $delay: number }>`
position: relative;
display: flex;
flex-direction: column;
gap: 6px;
padding: 9px 12px 10px;
border: 1px solid ${({ $error, theme }) => ($error ? 'rgba(241, 76, 76, 0.45)' : 'transparent')};
border-radius: 6px;
background: rgba(255, 255, 255, 0.015);
transition: background 0.18s, border-color 0.18s, box-shadow 0.18s;
animation: ${fieldIn} 0.22s ease backwards;
animation-delay: ${({ $delay }) => $delay}ms;
&::before {
content: '';
position: absolute;
left: -1px;
top: 9px;
bottom: 9px;
width: 2px;
border-radius: 2px;
background: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
opacity: 0;
transition: opacity 0.2s;
}
&:hover { background: rgba(255, 255, 255, 0.03); }
&:focus-within {
background: ${({ theme }) => theme.bgElev};
border-color: ${({ $error, theme }) => ($error ? 'rgba(241, 76, 76, 0.5)' : 'rgba(78, 161, 243, 0.4)')};
box-shadow: 0 0 0 2px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
&::before { opacity: 1; }
}
`
const FieldHead = styled.div`display: flex; align-items: center; gap: 8px; min-width: 0;`
const FieldIndex = styled.span`
font-family: ${({ theme }) => theme.mono};
font-size: 9.5px;
color: ${({ theme }) => theme.textDim};
background: ${({ theme }) => theme.bg};
border: 1px solid ${({ theme }) => theme.borderSoft};
border-radius: 3px;
padding: 2px 5px;
flex-shrink: 0;
`
const FieldName = styled.label`
font-family: ${({ theme }) => theme.mono};
font-size: 12.5px;
font-weight: 600;
color: ${({ theme }) => theme.text};
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
min-width: 0;
flex: 1;
cursor: pointer;
`
const TypeBadge = styled.span<{ $type: ColumnType }>`
font-family: ${({ theme }) => theme.mono};
font-size: 9px;
font-weight: 600;
text-transform: uppercase;
letter-spacing: 0.6px;
padding: 2px 7px;
border-radius: 3px;
border: 1px solid;
flex-shrink: 0;
${({ $type, theme }) => {
switch ($type) {
case 'INTEGER':
case 'REAL':
return `color: ${theme.warn}; border-color: rgba(220, 220, 170, 0.3); background: rgba(220, 220, 170, 0.07);`
case 'TEXT':
return `color: ${theme.accent}; border-color: rgba(78, 161, 243, 0.3); background: ${theme.accentDim};`
case 'BOOLEAN':
return `color: ${theme.ok}; border-color: rgba(78, 201, 176, 0.3); background: rgba(78, 201, 176, 0.07);`
default:
return `color: ${theme.textDim}; border-color: ${theme.borderSoft}; background: ${theme.bg};`
}
}}
`
const FieldInput = styled.input<{ $error?: boolean }>`
width: 100%;
background: ${({ theme }) => theme.bg};
color: ${({ theme }) => theme.text};
border: 1px solid ${({ $error, theme }) => ($error ? theme.danger : theme.border)};
border-radius: 4px;
padding: 7px 10px;
font-family: ${({ theme }) => theme.mono};
font-size: 12.5px;
user-select: text;
transition: border-color 0.15s, box-shadow 0.15s;
&::placeholder { color: ${({ theme }) => theme.textDim}; opacity: 0.55; }
&:focus {
outline: none;
border-color: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
box-shadow: 0 0 0 2px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
}
`
const FieldError = styled.p`
margin: 0;
font-size: 11px;
line-height: 1.4;
color: ${({ theme }) => theme.dangerHover};
animation: ${errorIn} 0.18s ease;
`
const FormHint = styled.p`
margin: 12px 0 0;
font-size: 11px;
color: ${({ theme }) => theme.textDim};
`
const FormActions = styled.div`margin-top: 14px; display: flex; justify-content: flex-end; gap: 8px;`

function buildInitialValues(
  columns: ColumnMeta[],
  initialValues: RowData | null
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const c of columns) {
    const raw = initialValues ? initialValues[c.col_name] : null
    if (raw === null || raw === undefined || raw === '') {
      result[c.col_name] = ''
    } else {
      result[c.col_name] = formatValue(raw, c.col_type)
    }
  }
  return result
}

function placeholderFor(type: ColumnType): string {
  switch (type) {
    case 'INTEGER':
      return 'ej. 42'
    case 'REAL':
      return 'ej. 3.14'
    case 'BOOLEAN':
      return 'true / false'
    case 'TEXT':
      return 'escribir texto'
    default:
      return 'cualquier valor'
  }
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
  onSubmit: (rowData: RowData) => Promise<void>
  onCancel: () => void
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    buildInitialValues(columns, initialValues)
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (colName: string, value: string) => {
    setValues((prev) => ({ ...prev, [colName]: value }))
    if (errors[colName]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[colName]
        return next
      })
    }
  }

  const handleSubmit = async () => {
    if (submitting) return

    const nextErrors: Record<string, string> = {}
    const rowData: RowData = {}

    for (const c of columns) {
      const raw = values[c.col_name] ?? ''
      const v = clientValidate(raw, c.col_type)
      if (!v.ok) {
        nextErrors[c.col_name] = v.error || 'Valor invalido'
      } else {
        rowData[c.col_name] = raw
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(rowData)
    } catch {
      setSubmitting(false)
    }
  }

  return (
    <FormEl
      onSubmit={(e) => {
        e.preventDefault()
        handleSubmit()
      }}
    >
      <FieldsList>
        {columns.map((c, i) => {
          const err = errors[c.col_name]
          const fieldId = 'record-field-' + c.col_name
          return (
            <FieldRow key={c.col_name} $error={!!err} $delay={Math.min(i, 10) * 30}>
              <FieldHead>
                <FieldIndex>#{i + 1}</FieldIndex>
                <FieldName htmlFor={fieldId}>{c.col_name}</FieldName>
                <TypeBadge $type={c.col_type}>{COLUMN_TYPES[c.col_type] || c.col_type}</TypeBadge>
              </FieldHead>
              <FieldInput
                id={fieldId}
                value={values[c.col_name] ?? ''}
                onChange={(e) => handleChange(c.col_name, e.target.value)}
                placeholder={placeholderFor(c.col_type)}
                autoComplete="off"
                spellCheck="false"
                $error={!!err}
                autoFocus={i === 0}
              />
              {err && <FieldError>{err}</FieldError>}
            </FieldRow>
          )
        })}
      </FieldsList>
      <FormHint>Los campos vacios se guardan como NULL.</FormHint>
      <FormActions>
        <Button type="button" $variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" $variant="primary" disabled={submitting}>
          {submitting ? 'Guardando...' : submitLabel}
        </Button>
      </FormActions>
    </FormEl>
  )
}
