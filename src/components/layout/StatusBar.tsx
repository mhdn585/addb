import styled from 'styled-components'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'

const StatusBarEl = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 24px;
  padding: 0 10px;
  background: ${({ theme }) => theme.bgElev};
  border-top: 1px solid ${({ theme }) => theme.border};
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
  flex-shrink: 0;
`

const StatusGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
`

const StatusItem = styled.span<{ $active?: boolean }>`
  padding: 0 7px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: ${({ theme }) => theme.mono};
  color: ${({ theme, $active }) => ($active ? theme.accent : theme.textDim)};
`

const Engine = styled(StatusItem)`
  color: ${({ theme }) => theme.ok};
  font-weight: 600;
`

export function StatusBar() {
  const currentDb = useDbStore((s) => s.currentDb)
  const currentTable = useTableStore((s) => s.currentTable)
  const rows = useTableStore((s) => s.rows)
  const selectedRowId = useTableStore((s) => s.selectedRowId)

  const totalRows = rows.length
  let rowsText = ''
  if (currentTable) {
    rowsText = totalRows + ' filas'
    if (selectedRowId != null) rowsText += ' \u00B7 registro #' + selectedRowId
  }

  return (
    <StatusBarEl>
      <StatusGroup>
        <StatusItem $active={!!currentDb}>
          {currentDb || 'Sin base de datos abierta'}
        </StatusItem>
        <StatusItem>{currentTable || ''}</StatusItem>
      </StatusGroup>
      <StatusGroup>
        <StatusItem>{rowsText}</StatusItem>
        <Engine>SQLite</Engine>
      </StatusGroup>
    </StatusBarEl>
  )
}
