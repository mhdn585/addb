import styled from 'styled-components'
import { Database, Table2, HardDrive } from 'lucide-react'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'
import { fmtBytes } from '@/utils/format'

const Bar = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  height: 28px;
  background: ${({ theme }) => theme.bgElev};
  border-top: 1px solid ${({ theme }) => theme.border};
  flex-shrink: 0;
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
`

const BarSection = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`

const BarItem = styled.span`
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;

  svg {
    width: 13px;
    height: 13px;
    color: ${({ theme }) => theme.accent};
  }
`

const Separator = styled.span`
  width: 1px;
  height: 14px;
  background: ${({ theme }) => theme.borderSoft};
`

const EngineBadge = styled.span`
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 3px;
  background: ${({ theme }) => theme.bgHover};
  color: ${({ theme }) => theme.accent};
`

export function StatusBar() {
  const currentDb = useDbStore((s) => s.currentDb)
  const currentTable = useTableStore((s) => s.currentTable)
  const rows = useTableStore((s) => s.rows)
  const databases = useDbStore((s) => s.databases)
  const activeDb = databases.find((d) => d.name === currentDb)

  return (
    <Bar>
      <BarSection>
        {currentDb && (
          <BarItem>
            <Database size={13} />
            {currentDb}
          </BarItem>
        )}
        {currentTable && (
          <>
            <Separator />
            <BarItem>
              <Table2 size={13} />
              {currentTable}
            </BarItem>
          </>
        )}
        {currentTable && rows.length > 0 && (
          <>
            <Separator />
            <BarItem>
              {rows.length} registro{rows.length !== 1 ? 's' : ''}
            </BarItem>
          </>
        )}
      </BarSection>
      <BarSection>
        {activeDb && (
          <BarItem>
            <HardDrive size={13} />
            {fmtBytes(activeDb.size)}
          </BarItem>
        )}
        <Separator />
        <EngineBadge>SQLite</EngineBadge>
      </BarSection>
    </Bar>
  )
}
