import { useRef, useEffect, useState, useCallback } from 'react'
import styled, { keyframes } from 'styled-components'
import { BuilderFieldHead, BuilderFieldLabel, Badge, BuilderNote, Kbd } from './BuilderStyles'
import { useBuilderStore } from '@/stores/builderStore'
import { useToast } from '@/hooks/useToast'
import { COLUMN_TYPES, COLUMN_TYPE_KEYS, IDENT_RE } from '@/utils/constants'
import type { ColumnType } from '@/types/table'

const colRowIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const ColRowEl = styled.div<{ $state: string; $delay: number }>`
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) 232px 20px;
  gap: 10px;
  align-items: center;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.015);
  transition: background 0.18s, border-color 0.18s, box-shadow 0.18s, opacity 0.18s;
  animation: ${colRowIn} 0.22s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
  opacity: ${({ $state }) => ($state === 'pending' ? 0.5 : 1)};
  ${({ $state, theme }) =>
    ($state === 'naming' || $state === 'choosing') &&
    `opacity: 1; background: ${theme.bgElev}; border-color: rgba(78, 161, 243, 0.45); box-shadow: 0 4px 14px rgba(0,0,0,0.22), 0 0 0 2px ${theme.accentDim};`}
  ${({ $state, theme }) =>
    $state === 'done' &&
    `opacity: 1; background: rgba(78, 201, 176, 0.045); border-color: rgba(78, 201, 176, 0.16);`}
`

const ColIndex = styled.span<{ $state: string }>`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  text-align: center;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.borderSoft};
  border-radius: 4px;
  padding: 3px 0;
  transition: color 0.2s, border-color 0.2s, background 0.2s;
  ${({ $state, theme }) =>
    ($state === 'naming' || $state === 'choosing') &&
    `color: ${theme.accent}; border-color: rgba(78, 161, 243, 0.4); background: ${theme.accentDim};`}
  ${({ $state, theme }) =>
    $state === 'done' &&
    `color: ${theme.ok}; border-color: rgba(78, 201, 176, 0.35); background: rgba(78, 201, 176, 0.08);`}
`

const ColNameInput = styled.input<{ $state: string }>`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  padding: 7px 10px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 12.5px;
  user-select: text;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  &::placeholder { color: ${({ theme }) => theme.textDim}; opacity: 0.55; }
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.accentDim};
  }
  ${({ $state, theme }) =>
    $state === 'done' &&
    `background: transparent; border-color: transparent; &:hover { background: ${theme.bg}; border-color: ${theme.border}; }`}
`

const DropdownWrap = styled.div`
  position: relative;
`

const DropdownTrigger = styled.button<{ $open?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ $open, theme }) => ($open ? theme.accent : theme.border)};
  border-radius: 4px;
  padding: 7px 10px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  &:hover { border-color: #4d4d4d; }
  &:focus-visible {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.accentDim};
  }
`

const DropdownValue = styled.span`
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const TypeKey = styled.span`
  color: ${({ theme }) => theme.warn};
  font-weight: 600;
`

const TypeSep = styled.span`
  color: ${({ theme }) => theme.textDim};
  margin: 0 6px;
`

const TypeLabel = styled.span`
  color: ${({ theme }) => theme.textDim};
`

const DropdownList = styled.ul<{ $open: boolean; $up: boolean }>`
  position: absolute;
  ${({ $up }) => ($up ? 'bottom: calc(100% + 5px);' : 'top: calc(100% + 5px);')}
  left: 0;
  right: 0;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: ${({ theme }) => theme.bgElev2};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
  z-index: 40;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transform: ${({ $open }) => ($open ? 'none' : 'translateY(-4px) scale(0.98)')};
  transform-origin: ${({ $up }) => ($up ? 'bottom center' : 'top center')};
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.14s ease, transform 0.14s ease;
`

const DropdownItem = styled.li<{ $active?: boolean; $selected?: boolean }>`
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 6px 9px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s, box-shadow 0.1s;
  ${({ $active, $selected, theme }) =>
    $active
      ? `background: ${theme.bgSelect}; box-shadow: inset 2px 0 0 ${theme.accent};`
      : $selected
        ? `background: ${theme.accentDim}; box-shadow: inset 2px 0 0 ${theme.accent};`
        : `&:hover { background: ${theme.bgHover}; }`}
`

const TypeOptKey = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 11.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.warn};
  min-width: 66px;
`

const TypeOptLabel = styled.span<{ $active?: boolean }>`
  font-size: 11px;
  color: ${({ $active, theme }) => ($active ? '#fff' : theme.textDim)};
`

const ColCheck = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: ${({ theme }) => theme.ok};
  opacity: 0;
  transform: scale(0.4);
  transition: opacity 0.2s, transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
`

export function StepColumns({ onSubmit }: { onSubmit?: () => void }) {
  const {
    step,
    columns,
    initColumns,
    setColumnName,
    setColumnType,
    setColumnState,
    setOpenDropdown,
    openDropdownIndex
  } = useBuilderStore()
  const { showToast } = useToast()
  const [dropdownActiveIndex, setDropdownActiveIndex] = useState<Record<number, number>>({})
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const wasDoneRef = useRef<Record<number, boolean>>({})

  useEffect(() => {
    initColumns(columns.length || 1)
  }, [])

  useEffect(() => {
    if (step === 'cols' && columns.length > 0) {
      const firstPending = columns.findIndex((c) => c.state === 'pending')
      if (firstPending >= 0) {
        setFocusIndex(firstPending)
        setColumnState(firstPending, 'naming')
      }
    }
  }, [step, columns.length])

  useEffect(() => {
    if (focusIndex !== null && focusIndex >= 0) {
      const el = inputRefs.current[focusIndex]
      el?.focus()
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [focusIndex])

  useEffect(() => {
    if (openDropdownIndex !== null) {
      const el = triggerRefs.current[openDropdownIndex]
      el?.focus()
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [openDropdownIndex])

  const validateName = useCallback(
    (index: number, name: string): boolean => {
      if (!name || !IDENT_RE.test(name)) {
        showToast(
          'Nombre de columna invalido en #' +
            (index + 1) +
            '. Debe iniciar con letra o _ y contener solo letras, numeros o guion bajo.',
          'error'
        )
        return false
      }
      const dup = columns.some(
        (c, i) => i !== index && c.name.toLowerCase() === name.toLowerCase()
      )
      if (dup) {
        showToast('Columna duplicada: "' + name + '".', 'error')
        return false
      }
      return true
    },
    [columns, showToast]
  )

  const openDropdownFor = (index: number) => {
    wasDoneRef.current[index] = columns[index].state === 'done'
    setColumnState(index, 'choosing')
    setOpenDropdown(index)
    setDropdownActiveIndex((prev) => ({
      ...prev,
      [index]: Math.max(0, COLUMN_TYPE_KEYS.indexOf(columns[index].type))
    }))
  }

  const closeDropdownFor = (index: number, refocusInput = false) => {
    setOpenDropdown(null)
    setColumnState(index, wasDoneRef.current[index] ? 'done' : 'naming')
    if (refocusInput) inputRefs.current[index]?.focus()
  }

  const handleNameKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && columns[index].name.trim()) {
      e.preventDefault()
      if (validateName(index, columns[index].name)) openDropdownFor(index)
      return
    }
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (columns.every((c) => c.state === 'done')) {
      onSubmit?.()
      return
    }
    if (!validateName(index, columns[index].name)) return
    openDropdownFor(index)
  }

  const chooseType = (index: number, type: ColumnType) => {
    setColumnType(index, type)
    setColumnState(index, 'done')
    setOpenDropdown(null)
    const next = columns.findIndex((c, i) => i !== index && c.state !== 'done')
    if (next >= 0) {
      setFocusIndex(next)
      setColumnState(next, 'naming')
    } else {
      setFocusIndex(-1)
      onSubmit?.()
    }
  }

  const doneCount = columns.filter((c) => c.state === 'done').length
  const allDone = columns.length > 0 && doneCount === columns.length

  return (
    <div>
      <BuilderFieldHead>
        <BuilderFieldLabel>Esquema de columnas</BuilderFieldLabel>
        <Badge $complete={allDone}>
          {doneCount} / {columns.length}
        </Badge>
      </BuilderFieldHead>
      <Container>
        {columns.map((col, i) => (
          <ColRowEl key={i} $state={col.state} $delay={i * 35}>
            <ColIndex $state={col.state}>#{i + 1}</ColIndex>
            <ColNameInput
              ref={(el) => {
                inputRefs.current[i] = el
              }}
              $state={col.state}
              value={col.name}
              onChange={(e) => setColumnName(i, e.target.value)}
              onFocus={() => {
                if (col.state === 'done' || col.state === 'pending') {
                  setColumnState(i, 'naming')
                }
              }}
              onKeyDown={(e) => handleNameKeyDown(i, e)}
              placeholder="nombre_columna"
              autoComplete="off"
              spellCheck="false"
              maxLength={64}
            />
            <DropdownWrap>
              <DropdownTrigger
                ref={(el) => {
                  triggerRefs.current[i] = el
                }}
                $open={openDropdownIndex === i}
                disabled={col.state === 'pending'}
                onClick={() => {
                  if (openDropdownIndex === i) {
                    closeDropdownFor(i)
                  } else {
                    if (!validateName(i, col.name)) return
                    openDropdownFor(i)
                  }
                }}
                onKeyDown={(e) => {
                  if (openDropdownIndex !== i) {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      if (columns.every((c) => c.state === 'done')) {
                        onSubmit?.()
                        return
                      }
                      if (!validateName(i, col.name)) return
                      openDropdownFor(i)
                      return
                    }
                    if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault()
                      if (!validateName(i, col.name)) return
                      openDropdownFor(i)
                    }
                    return
                  }
                  switch (e.key) {
                    case 'Enter':
                    case ' ':
                      e.preventDefault()
                      chooseType(i, COLUMN_TYPE_KEYS[dropdownActiveIndex[i] ?? 0])
                      break
                    case 'ArrowDown':
                      e.preventDefault()
                      setDropdownActiveIndex((prev) => ({
                        ...prev,
                        [i]: ((prev[i] ?? 0) + 1) % COLUMN_TYPE_KEYS.length
                      }))
                      break
                    case 'ArrowUp':
                      e.preventDefault()
                      setDropdownActiveIndex((prev) => ({
                        ...prev,
                        [i]: ((prev[i] ?? 0) - 1 + COLUMN_TYPE_KEYS.length) % COLUMN_TYPE_KEYS.length
                      }))
                      break
                    case 'Escape':
                      e.preventDefault()
                      closeDropdownFor(i, true)
                      break
                    case 'Tab':
                      closeDropdownFor(i)
                      break
                  }
                }}
              >
                <DropdownValue>
                  <TypeKey>{col.type}</TypeKey>
                  <TypeSep>·</TypeSep>
                  <TypeLabel>{COLUMN_TYPES[col.type]}</TypeLabel>
                </DropdownValue>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  style={{
                    flexShrink: 0,
                    transition: 'transform 0.18s',
                    transform: openDropdownIndex === i ? 'rotate(180deg)' : 'none'
                  }}
                >
                  <path
                    d="M1.5 3.5L5 7l3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </DropdownTrigger>
              <DropdownList $open={openDropdownIndex === i} $up={false}>
                {COLUMN_TYPE_KEYS.map((key, ti) => {
                  const isActive = ti === (dropdownActiveIndex[i] ?? 0) && openDropdownIndex === i
                  return (
                    <DropdownItem
                      key={key}
                      $active={isActive}
                      $selected={key === col.type}
                      onMouseEnter={() => setDropdownActiveIndex((prev) => ({ ...prev, [i]: ti }))}
                      onClick={() => chooseType(i, key)}
                    >
                      <TypeOptKey>{key}</TypeOptKey>
                      <TypeOptLabel $active={isActive}>{COLUMN_TYPES[key]}</TypeOptLabel>
                    </DropdownItem>
                  )
                })}
              </DropdownList>
            </DropdownWrap>
            <ColCheck
              style={col.state === 'done' ? { opacity: 1, transform: 'scale(1)' } : undefined}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2 6.5L4.8 9L10 3.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </ColCheck>
          </ColRowEl>
        ))}
      </Container>
      <BuilderNote>
        Escribe el nombre, presiona <Kbd>Enter</Kbd> y elige el tipo con las flechas o el mouse.
      </BuilderNote>
    </div>
  )
}
