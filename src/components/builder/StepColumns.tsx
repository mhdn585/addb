import { useCallback, useEffect, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import { ChevronDown, Type, Check, AlertTriangle } from 'lucide-react'
import { Input, FieldHint } from '@/styles/components/Input'
import { BuilderCard, BuilderTitle, BuilderDesc, Kbd } from './BuilderStyles'
import { COLUMN_TYPES, IDENT_RE } from '@/utils/constants'
import { focusNextField } from '@/hooks/useEnterNavigation'
import type { ColumnType } from '@/types/table'

const rowIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`

const FieldList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
`

const FieldRow = styled.div<{ $open?: boolean; $error?: boolean; $delay: number }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  padding: 8px 8px 8px 12px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid
    ${({ $open, $error, theme }) =>
      $error ? theme.danger : $open ? theme.accent : theme.border};
  border-radius: 8px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  animation: ${rowIn} 0.28s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
  &:hover {
    border-color: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
  }
  &:focus-within {
    border-color: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
    box-shadow: 0 0 0 3px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
  }
`

const FieldIndex = styled.span`
  min-width: 22px;
  text-align: right;
  flex-shrink: 0;
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  font-weight: 600;
  color: ${({ theme }) => theme.textDim};
`

const FieldInput = styled(Input)`
  flex: 1;
  min-width: 0;
  padding: 4px 0;
  background: transparent;
  border: none;
  border-radius: 0;
  font-family: ${({ theme }) => theme.mono};
  font-size: 13px;
  &:focus {
    box-shadow: none;
    border-color: transparent;
  }
`

const FieldWarn = styled.span`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  color: ${({ theme }) => theme.danger};
  svg {
    width: 14px;
    height: 14px;
  }
`

const TypeDropdown = styled.div`
  position: relative;
  flex-shrink: 0;
`

const TypeTrigger = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 112px;
  padding: 5px 8px;
  background: ${({ theme }) => theme.bgHover};
  border: none;
  border-radius: 5px;
  color: ${({ theme }) => theme.textDim};
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
  svg {
    width: 14px;
    height: 14px;
  }
  &:hover {
    background: ${({ theme }) => theme.bgElev2};
    color: ${({ theme }) => theme.text};
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const ChevronWrap = styled.span<{ $open: boolean }>`
  display: flex;
  margin-left: auto;
  transition: transform 0.15s ease;
  transform: ${({ $open }) => ($open ? 'rotate(180deg)' : 'none')};
`

const TypeMenu = styled.div<{ $open: boolean }>`
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 160px;
  padding: 5px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  z-index: 50;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transform: ${({ $open }) => ($open ? 'none' : 'translateY(-4px)')};
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.12s ease, transform 0.12s ease;
`

const TypeOption = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  border: none;
  border-radius: 5px;
  background: ${({ $selected, theme }) => ($selected ? theme.accentDim : 'transparent')};
  color: ${({ $selected, theme }) => ($selected ? theme.accent : theme.text)};
  text-align: left;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.08s ease;
  &:hover {
    background: ${({ theme }) => theme.bgHover};
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const TypeOptionMeta = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
`

const TypeHint = styled.span`
  font-size: 10px;
  color: ${({ theme }) => theme.textDim};
  opacity: 0.6;
`

export function StepColumns({
  columns,
  openDropdownIndex,
  onNameChange,
  onTypeChange,
  onToggleDropdown,
  onFinish
}: {
  columns: { name: string; type: ColumnType }[]
  openDropdownIndex: number | null
  onNameChange: (index: number, name: string) => void
  onTypeChange: (index: number, type: ColumnType) => void
  onToggleDropdown: (index: number | null) => void
  onFinish?: () => void
}) {
  const typeEntries = Object.entries(COLUMN_TYPES) as [ColumnType, string][]
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (openDropdownIndex === null) return
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-type-dropdown]')) onToggleDropdown(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleDropdown(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openDropdownIndex, onToggleDropdown])

  const handleFieldKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter') return
      if (e.nativeEvent.isComposing) return
      const target = e.target as HTMLElement
      if (target.tagName === 'TEXTAREA') return
      e.preventDefault()
      const moved = focusNextField(target, listRef.current)
      if (!moved && onFinish) {
        onFinish()
      }
    },
    [onFinish]
  )

  const nameCounts = new Map<string, number>()
  for (const c of columns) {
    const key = c.name.trim().toLowerCase()
    if (key) nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1)
  }

  return (
    <BuilderCard>
      <BuilderTitle>Paso 3: Configurar columnas</BuilderTitle>
      <BuilderDesc>
        Asigna un nombre y tipo de dato a cada columna. El tipo determina que valores puede
        almacenar.
      </BuilderDesc>
      <FieldList ref={listRef}>
        {columns.map((col, i) => {
          const trimmed = col.name.trim()
          const key = trimmed.toLowerCase()
          const isInvalid = trimmed !== '' && !IDENT_RE.test(trimmed)
          const isDuplicate = key !== '' && (nameCounts.get(key) ?? 0) > 1
          const hasError = isInvalid || isDuplicate
          const errorTitle = isDuplicate
            ? 'Columna duplicada'
            : isInvalid
              ? 'Nombre de columna invalido'
              : undefined
          const isOpen = openDropdownIndex === i
          return (
            <FieldRow key={i} $open={isOpen} $error={hasError} $delay={Math.min(i, 10) * 22}>
              <FieldIndex>{i + 1}.</FieldIndex>
              <FieldInput
                value={col.name}
                onChange={(e) => onNameChange(i, e.target.value)}
                onKeyDown={handleFieldKeyDown}
                placeholder={'columna_' + (i + 1)}
                autoComplete="off"
                spellCheck={false}
                autoFocus={i === 0}
                aria-invalid={hasError}
                title={errorTitle}
              />
              {hasError && (
                <FieldWarn title={errorTitle}>
                  <AlertTriangle />
                </FieldWarn>
              )}
              <TypeDropdown data-type-dropdown>
                <TypeTrigger
                  $open={isOpen}
                  onClick={() => onToggleDropdown(isOpen ? null : i)}
                  aria-haspopup="listbox"
                  aria-expanded={isOpen}
                >
                  <Type size={12} />
                  {COLUMN_TYPES[col.type] || col.type}
                  <ChevronWrap $open={isOpen}>
                    <ChevronDown size={12} />
                  </ChevronWrap>
                </TypeTrigger>
                <TypeMenu $open={isOpen} role="listbox">
                  {typeEntries.map(([typeKey, label]) => {
                    const selected = typeKey === col.type
                    return (
                      <TypeOption
                        key={typeKey}
                        $selected={selected}
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onTypeChange(i, typeKey)
                          onToggleDropdown(null)
                        }}
                      >
                        {label}
                        <TypeOptionMeta>
                          <TypeHint>{typeKey}</TypeHint>
                          {selected && <Check size={13} strokeWidth={3} />}
                        </TypeOptionMeta>
                      </TypeOption>
                    )
                  })}
                </TypeMenu>
              </TypeDropdown>
            </FieldRow>
          )
        })}
      </FieldList>
      <FieldHint>
        Presiona <Kbd>Enter</Kbd> para pasar a la siguiente columna. En la ultima, finaliza la
        tabla.
      </FieldHint>
    </BuilderCard>
  )
}
