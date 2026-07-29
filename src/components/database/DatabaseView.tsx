import styled from 'styled-components'
import { useUiStore } from '@/stores/uiStore'
import { useDbStore } from '@/stores/dbStore'
import { Sidebar } from '@/components/layout/Sidebar'
import { DatabaseOverview } from '@/components/database/DatabaseOverview'
import { TableViewer } from '@/components/table/TableViewer'
import { EmptyState } from '@/components/table/EmptyState'
import { TableBuilder } from '@/components/builder/TableBuilder'
import { useResize } from '@/hooks/useResize'

const Layout = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
`

const ResizeHandle = styled.div`
  width: 4px;
  flex-shrink: 0;
  cursor: col-resize;
  background: transparent;
  position: relative;
  z-index: 5;
  margin-left: -2px;
  transition: background 0.12s ease;

  &::after {
    content: '';
    position: absolute;
    left: 1px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: ${({ theme }) => theme.borderSoft};
    border-radius: 1px;
    transition: background 0.12s ease;
  }

  &:hover::after,
  &:active::after {
    background: ${({ theme }) => theme.accent};
  }
`

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  background: ${({ theme }) => theme.bg};
`

export function DatabaseView() {
  const currentDb = useDbStore((s) => s.currentDb)
  const currentPane = useUiStore((s) => s.currentPane)
  const setPane = useUiStore((s) => s.setPane)

  const { onMouseDown } = useResize()

  if (!currentDb) return null

  return (
    <Layout>
      <Sidebar dbName={currentDb} onNewTable={() => setPane('builder')} />
      <ResizeHandle onMouseDown={onMouseDown} />
      <MainArea>
        {currentPane === 'overview' && (
          <DatabaseOverview dbName={currentDb} onNewTable={() => setPane('builder')} />
        )}
        {currentPane === 'empty' && <EmptyState onNewTable={() => setPane('builder')} />}
        {currentPane === 'table' && <TableViewer dbName={currentDb} />}
        {currentPane === 'builder' && (
          <TableBuilder dbName={currentDb} onDone={() => setPane('table')} />
        )}
      </MainArea>
    </Layout>
  )
}
