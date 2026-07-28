import { useEffect, useCallback, useState } from 'react'
import styled from 'styled-components'
import { Sidebar } from '@/components/layout/Sidebar'
import { ResizeHandle } from '@/components/layout/ResizeHandle'
import { TableViewer } from '@/components/table/TableViewer'
import { EmptyState } from '@/components/table/EmptyState'
import { TableBuilder } from '@/components/builder/TableBuilder'
import { DatabaseOverview } from '@/components/database/DatabaseOverview'
import { useResize } from '@/hooks/useResize'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'
import { useUiStore } from '@/stores/uiStore'

const Layout = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
`

const MainArea = styled.div`
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`

const Pane = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  min-width: 0;
`

export function DatabaseView() {
  const currentDb = useDbStore((s) => s.currentDb)
  const tables = useTableStore((s) => s.tables)
  const currentTable = useTableStore((s) => s.currentTable)
  const setCurrentTable = useTableStore((s) => s.setCurrentTable)
  const fetchTables = useTableStore((s) => s.fetchTables)
  const dropTable = useTableStore((s) => s.dropTable)
  const currentPane = useUiStore((s) => s.currentPane)
  const setPane = useUiStore((s) => s.setPane)
  const { onMouseDown } = useResize()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(false)
    if (currentDb) {
      fetchTables(currentDb).then(() => setReady(true))
    } else {
      setReady(true)
    }
  }, [currentDb, fetchTables])

  useEffect(() => {
    if (!ready) return
    if (currentTable) {
      setPane('table')
    } else if (tables.length > 0) {
      setPane('overview')
    } else {
      setPane('empty')
    }
  }, [ready, currentTable, tables, setPane])

  const handleNewTable = useCallback(() => setPane('builder'), [setPane])

  const handleOpenTable = useCallback(
    (name: string) => setCurrentTable(name),
    [setCurrentTable]
  )

  const handleDropTable = useCallback(
    async (name: string) => {
      if (!currentDb) return
      await dropTable(currentDb, name)
    },
    [currentDb, dropTable]
  )

  const isBuilder = currentPane === 'builder'
  const showAsBuilder = ready && isBuilder
  const showAsOverview = ready && !isBuilder && !currentTable && tables.length > 0
  const showAsTable = ready && !isBuilder && !!currentTable
  const showAsEmpty = ready && !isBuilder && !currentTable && tables.length === 0

  return (
    <Layout>
      <Sidebar dbName={currentDb} onNewTable={handleNewTable} />
      <ResizeHandle onMouseDown={onMouseDown} />
      <MainArea>
        {showAsBuilder && (
          <Pane>
            <TableBuilder dbName={currentDb} />
          </Pane>
        )}
        {showAsOverview && (
          <Pane>
            <DatabaseOverview
              dbName={currentDb}
              tables={tables}
              onOpenTable={handleOpenTable}
              onDeleteTable={handleDropTable}
              onCreateTable={handleNewTable}
            />
          </Pane>
        )}
        {showAsTable && <TableViewer dbName={currentDb} />}
        {showAsEmpty && (
          <Pane>
            <EmptyState onCreateFirstTable={handleNewTable} />
          </Pane>
        )}
      </MainArea>
    </Layout>
  )
}
