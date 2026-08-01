import { useCallback, useEffect } from 'react'
import styled from 'styled-components'
import { useUiStore } from '@/stores/uiStore'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'
import { useTable } from '@/hooks/useTable'
import { Sidebar } from '@/components/layout/Sidebar'
import { DatabaseOverview } from '@/components/database/DatabaseOverview'
import { TableViewer } from '@/components/table/TableViewer'
import { EmptyState } from '@/components/table/EmptyState'
import { TableBuilder } from '@/components/builder/TableBuilder'
import { StepTypeSelect } from '@/components/builder/StepTypeSelect'
import { InventoryBuilder } from '@/components/builder/InventoryBuilder'
import { useResize } from '@/hooks/useResize'
import type { TableKind } from '@/components/builder/StepTypeSelect'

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
  const builderKind = useUiStore((s) => s.builderKind)
  const openTypeSelect = useUiStore((s) => s.openTypeSelect)
  const setBuilderKind = useUiStore((s) => s.setBuilderKind)
  const setCurrentTable = useTableStore((s) => s.setCurrentTable)
  const { fetchTables } = useTable()
  const { onMouseDown } = useResize()

  useEffect(() => {
    if (!currentDb) return
    fetchTables(currentDb).then(() => {
      const tables = useTableStore.getState().tables
      setPane(tables.length > 0 ? 'overview' : 'empty')
    })
  }, [currentDb, fetchTables, setPane])

  const handleTypeSelect = useCallback(
    (kind: TableKind) => {
      if (kind === 'registro') {
        setPane('builder')
      } else {
        setBuilderKind('inventario')
      }
    },
    [setPane, setBuilderKind]
  )

  const handleInventoryDone = useCallback(
    (createdTable: string) => {
      setBuilderKind(null)
      if (createdTable) {
        setCurrentTable(createdTable)
        setPane('table')
      } else {
        setPane('overview')
      }
    },
    [setBuilderKind, setCurrentTable, setPane]
  )

  if (!currentDb) return null

  const showInventory = currentPane === 'type-select' && builderKind === 'inventario'

  return (
    <Layout>
      <Sidebar dbName={currentDb} onNewTable={openTypeSelect} />
      <ResizeHandle onMouseDown={onMouseDown} />
      <MainArea>
        {currentPane === 'overview' && (
          <DatabaseOverview dbName={currentDb} onNewTable={openTypeSelect} />
        )}
        {currentPane === 'empty' && <EmptyState onNewTable={openTypeSelect} />}
        {currentPane === 'table' && <TableViewer dbName={currentDb} />}
        {currentPane === 'builder' && (
          <TableBuilder dbName={currentDb} onDone={() => setPane('table')} />
        )}
        {currentPane === 'type-select' && !showInventory && (
          <StepTypeSelect onSelect={handleTypeSelect} />
        )}
        {showInventory && (
          <InventoryBuilder
            dbName={currentDb}
            onBack={openTypeSelect}
            onDone={handleInventoryDone}
          />
        )}
      </MainArea>
    </Layout>
  )
}
