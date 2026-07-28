import { useState, useRef, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import { useTableStore } from '@/stores/tableStore'
import { useTable } from '@/hooks/useTable'
import { useModal } from '@/hooks/useModal'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useUiStore } from '@/stores/uiStore'
import { useToastStore } from '@/stores/toastStore'
import { Button } from '@/styles/components/Button'
import { ModalDialog } from '@/components/common/Modal'
import { RecordForm } from '@/components/common/RecordForm'
import { COLUMN_TYPES } from '@/utils/constants'
import { clientValidate } from '@/utils/validation'
import { formatValue } from '@/utils/format'
import type { ColumnMeta, ColumnType } from '@/types/table'
import type { RowData } from '@/types/record'

type FormMode = 'insert' | 'edit'

interface FormState {
  open: boolean
  mode: FormMode
  rowId: number | null
}

const PaneEl = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  min-width: 0;
`

const PaneHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 20px;
  background: ${({ theme }) => theme.bgElev};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  flex-shrink: 0;
`

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  h2 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    font-family: ${({ theme }) => theme.mono};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`

const PaneMeta = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const PaneActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`

const MenuWrap = styled.div`
  position: relative;
`

const MenuTrigger = styled.button<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: ${({ theme, $open }) => ($open ? theme.bgHover : theme.bgElev2)};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme, $open }) => ($open ? theme.accent : theme.border)};
  border-radius: 4px;
  padding: 6px 12px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.15s, border-color 0.15s;

  svg {
    flex-shrink: 0;
    transition: transform 0.18s ease;
    transform: ${({ $open }) => ($open ? 'rotate(180deg)' : 'none')};
  }

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`

const MenuDropdown = styled.div<{ $open: boolean }>`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 230px;
  padding: 5px;
  background: ${({ theme }) => theme.bgElev2};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
  z-index: 60;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transform: ${({ $open }) => ($open ? 'none' : 'translateY(-4px) scale(0.98)')};
  transform-origin: top right;
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.14s ease, transform 0.14s ease;
`

const MenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 7px 10px;
  background: none;
  border: none;
  border-radius: 4px;
  color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.text)};
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease, color 0.1s ease;

  &:hover {
    background: ${({ $danger, theme }) => ($danger ? theme.dangerDim : theme.bgHover)};
    color: ${({ $danger, theme }) => ($danger ? theme.dangerHover : theme.text)};
  }

  &:focus-visible {
    outline: 1px solid ${({ theme }) => theme.accent};
    outline-offset: -1px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:disabled:hover {
    background: none;
    color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.text)};
  }
`

const MenuSep = styled.div`
  height: 1px;
  margin: 5px 4px;
  background: ${({ theme }) => theme.borderSoft};
`

const MenuKbd = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 3px;
  padding: 1px 5px;
`

const loadSlide = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
`

const TableArea = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
`

const LoadingBar = styled.div<{ $visible: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 5;
  overflow: hidden;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transition: opacity 0.2s ease;
  pointer-events: none;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 40%;
    height: 100%;
    background: linear-gradient(90deg, transparent, ${({ theme }) => theme.accent}, transparent);
    animation: ${loadSlide} 1.1s ease-in-out infinite;
  }
`

const TableWrap = styled.div`
  flex: 1;
  overflow: auto;
  min-height: 0;
  background: ${({ theme }) => theme.bg};
  overscroll-behavior: contain;
`

const Table = styled.table`
  border-collapse: collapse;
  width: 100%;
  min-width: max-content;
`

const Th = styled.th`
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${({ theme }) => theme.bgElev2};
  font-family: ${({ theme }) => theme.sans};
  font-size: 11px;
  font-weight: 600;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  padding: 5px 12px;
  text-align: left;
  border-right: 1px solid ${({ theme }) => theme.borderSoft};
  white-space: nowrap;
`

const ColType = styled.span`
  display: block;
  font-family: ${({ theme }) => theme.mono};
  font-size: 9px;
  font-weight: 400;
  color: ${({ theme }) => theme.textDim};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 1px;
`

const Td = styled.td<{ $selected?: boolean; $empty?: boolean; $error?: boolean; $editable?: boolean }>`
  padding: 5px 12px;
  text-align: left;
  border-bottom: 1px solid ${({ theme }) => theme.borderSoft};
  border-right: 1px solid ${({ theme }) => theme.borderSoft};
  white-space: nowrap;
  font-family: ${({ theme }) => theme.mono};
  font-size: 12px;
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background 0.1s ease;

  ${({ $empty, theme }) =>
    $empty &&
    `color: ${theme.textDim}; font-style: italic;`}
  ${({ $error }) =>
    $error &&
    `background: rgba(241, 76, 76, 0.18);`}
  ${({ $editable, theme }) =>
    $editable &&
    `cursor: text; &:hover { background: ${theme.accentDim}; }`}
`

const RowIdTd = styled(Td)`
  color: ${({ theme }) => theme.textDim};
  min-width: 50px;
  text-align: right;
  background: rgba(255, 255, 255, 0.02);
`

const Tr = styled.tr<{ $selected?: boolean }>`
  transition: background 0.1s ease, box-shadow 0.1s ease;

  &:hover {
    background: ${({ theme }) => theme.bgHover};
  }

  ${({ $selected, theme }) =>
    $selected &&
    `background: ${theme.bgSelect}; box-shadow: inset 2px 0 0 ${theme.accent}; &:hover { background: ${theme.bgSelectHover}; }`}
`

const CellInput = styled.input<{ $error?: boolean }>`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
  border-radius: 2px;
  padding: 3px 5px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 12px;
  user-select: text;
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
  }
`

const EmptyMsg = styled.td`
  color: ${({ theme }) => theme.textDim};
  font-style: italic;
  text-align: center;
  padding: 24px 12px;
`

export function TableViewer({ dbName }: { dbName: string }) {
  const {
    currentTable,
    columns,
    rows,
    selectedRowId,
    loading,
    fetchRecords,
    updateRecord,
    insertRecord,
    deleteRecord,
    selectRow
  } = useTable()
  const { confirm } = useModal()
  const tableMenuOpen = useUiStore((s) => s.tableMenuOpen)
  const toggleTableMenu = useUiStore((s) => s.toggleTableMenu)
  const closeTableMenu = useUiStore((s) => s.closeTableMenu)
  const menuRef = useRef<HTMLDivElement>(null)
  const [formState, setFormState] = useState<FormState>({ open: false, mode: 'insert', rowId: null })

  useEffect(() => {
    if (currentTable && dbName) fetchRecords(dbName, currentTable)
  }, [dbName, currentTable, fetchRecords])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (tableMenuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeTableMenu()
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [tableMenuOpen, closeTableMenu])

  const openInsertForm = () => {
    closeTableMenu()
    setFormState({ open: true, mode: 'insert', rowId: null })
  }

  const openEditForm = () => {
    if (formState.open || selectedRowId == null) return
    closeTableMenu()
    setFormState({ open: true, mode: 'edit', rowId: selectedRowId })
  }

  const closeForm = () => setFormState({ open: false, mode: 'insert', rowId: null })

  const handleFormSubmit = async (rowData: RowData) => {
    if (!currentTable) return
    if (formState.mode === 'insert') {
      await insertRecord(dbName, currentTable, rowData)
    } else if (formState.rowId != null) {
      await updateRecord(dbName, currentTable, formState.rowId, rowData)
    }
    closeForm()
  }

  const handleDeleteRow = () => {
    if (formState.open || selectedRowId == null) return
    closeTableMenu()
    confirm(
      'Eliminar registro',
      'Eliminar el registro <b>#' + selectedRowId + '</b>? Esta accion no se puede deshacer.',
      async () => {
        const id = selectedRowId
        useUiStore.getState().closeModal()
        if (currentTable) await deleteRecord(dbName, currentTable, id)
      }
    )
  }

  const handleDropTable = () => {
    closeTableMenu()
    confirm(
      'Eliminar tabla',
      'Seguro que deseas eliminar la tabla <b>' + currentTable + '</b> y todos sus registros?',
      async () => {
        useUiStore.getState().closeModal()
        if (currentTable) await useTableStore.getState().dropTable(dbName, currentTable)
      }
    )
  }

  useKeyboard({
    onEditRow: openEditForm,
    onDeleteRow: handleDeleteRow
  })

  const editRow =
    formState.mode === 'edit' && formState.rowId != null
      ? rows.find((r) => r.id === formState.rowId) ?? null
      : null

  return (
    <PaneEl>
      <PaneHead>
        <TitleGroup>
          <h2>{currentTable}</h2>
          <PaneMeta>
            {rows.length} registros · {columns.length} columnas
          </PaneMeta>
        </TitleGroup>
        <PaneActions>
          <Button $variant="primary" onClick={openInsertForm}>
            + Agregar registro
          </Button>
          <MenuWrap ref={menuRef}>
            <MenuTrigger $open={tableMenuOpen} onClick={toggleTableMenu}>
              Opciones
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path
                  d="M1.5 3.5L5 7l3.5-3.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </MenuTrigger>
            <MenuDropdown $open={tableMenuOpen}>
              <MenuItem disabled={selectedRowId == null} onClick={openEditForm}>
                Modificar registro <MenuKbd>F2</MenuKbd>
              </MenuItem>
              <MenuItem $danger disabled={selectedRowId == null} onClick={handleDeleteRow}>
                Eliminar registro <MenuKbd>Supr</MenuKbd>
              </MenuItem>
              <MenuSep />
              <MenuItem $danger onClick={handleDropTable}>
                Eliminar tabla
              </MenuItem>
            </MenuDropdown>
          </MenuWrap>
        </PaneActions>
      </PaneHead>
      <TableArea>
        <LoadingBar $visible={loading} />
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th style={{ textAlign: 'right' }}>id</Th>
                {columns.map((c) => (
                  <Th key={c.col_name}>
                    {c.col_name}
                    <ColType>{COLUMN_TYPES[c.col_type] || c.col_type}</ColType>
                  </Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <EmptyMsg colSpan={columns.length + 1}>
                    Tabla vacia. Presiona "+ Agregar registro".
                  </EmptyMsg>
                </tr>
              )}
              {rows.map((row) => (
                <TableRow
                  key={row.id as number}
                  row={row}
                  columns={columns}
                  selected={row.id === selectedRowId}
                  onSelect={() => selectRow(row.id as number)}
                  onCellEdit={async (colName, _colType, newVal) => {
                    if (!currentTable) return
                    const fullRow: RowData = {}
                    columns.forEach((c) => {
                      fullRow[c.col_name] =
                        c.col_name === colName ? newVal : row[c.col_name] ?? ''
                    })
                    await updateRecord(dbName, currentTable, row.id as number, fullRow)
                  }}
                />
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </TableArea>
      <ModalDialog
        open={formState.open}
        title={formState.mode === 'insert' ? 'Nuevo registro' : 'Modificar registro #' + formState.rowId}
        onClose={closeForm}
      >
        <RecordForm
          columns={columns}
          initialValues={editRow}
          submitLabel={formState.mode === 'insert' ? 'Agregar' : 'Guardar'}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
        />
      </ModalDialog>
    </PaneEl>
  )
}

function TableRow({
  row,
  columns,
  selected,
  onSelect,
  onCellEdit
}: {
  row: RowData
  columns: ColumnMeta[]
  selected: boolean
  onSelect: () => void
  onCellEdit: (colName: string, colType: ColumnType, value: string) => Promise<void>
}) {
  return (
    <Tr $selected={selected} onClick={onSelect}>
      <RowIdTd>{String(row.id)}</RowIdTd>
      {columns.map((c) => (
        <EditableCell
          key={c.col_name}
          value={row[c.col_name]}
          colName={c.col_name}
          colType={c.col_type}
          onSave={onCellEdit}
        />
      ))}
    </Tr>
  )
}

function EditableCell({
  value,
  colName,
  colType,
  onSave
}: {
  value: unknown
  colName: string
  colType: ColumnType
  onSave: (colName: string, colType: ColumnType, value: string) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef(false)
  const isEmpty = value === null || value === undefined || value === ''
  const displayText = isEmpty ? '(vacio)' : formatValue(value, colType)

  const startEdit = () => {
    doneRef.current = false
    setEditing(true)
    setEditValue(isEmpty ? '' : String(value))
    setError(false)
    setTimeout(() => inputRef.current?.select(), 0)
  }

  const commit = async (save: boolean) => {
    if (doneRef.current) return
    if (!save) {
      doneRef.current = true
      setEditing(false)
      return
    }
    const v = clientValidate(editValue, colType)
    if (!v.ok) {
      setError(true)
      useToastStore.getState().addToast('Columna "' + colName + '": ' + v.error, 'error')
      return
    }
    doneRef.current = true
    setEditing(false)
    try {
      await onSave(colName, colType, editValue)
    } catch {
      setError(true)
    }
  }

  if (editing) {
    return (
      <Td>
        <CellInput
          ref={inputRef}
          value={editValue}
          $error={error}
          onChange={(e) => {
            setEditValue(e.target.value)
            setError(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit(true)
            } else if (e.key === 'Escape') {
              e.preventDefault()
              commit(false)
            }
          }}
          onBlur={() => commit(true)}
        />
      </Td>
    )
  }

  return (
    <Td $empty={isEmpty} $error={error} $editable onDoubleClick={startEdit}>
      {displayText}
    </Td>
  )
}
