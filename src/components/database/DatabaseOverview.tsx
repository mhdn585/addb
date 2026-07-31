import { useEffect } from 'react'
import styled from 'styled-components'
import { Table2, Eye, Plus } from 'lucide-react'
import { useTable } from '@/hooks/useTable'
import { useModal } from '@/hooks/useModal'
import { useUiStore } from '@/stores/uiStore'
import { Button } from '@/styles/components/Button'

const PaneEl = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  min-width: 0;
  padding: 28px 32px;
  overflow-y: auto;
`

const PaneHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
`

const Title = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const TableList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const TableRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }
`

const TableIcon = styled.div`
  display: flex;
  color: ${({ theme }) => theme.accent};
`

const TableInfo = styled.div`
  flex: 1;
  min-width: 0;
`

const TableName = styled.div`
  font-weight: 600;
  font-size: 13px;
  color: ${({ theme }) => theme.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const TableMeta = styled.div`
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
  margin-top: 2px;
`

const TableActions = styled.div`
  display: flex;
  gap: 6px;
  flex-shrink: 0;
`

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px 20px;
  color: ${({ theme }) => theme.textDim};
  text-align: center;
`

const EmptyTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const EmptyText = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  max-width: 340px;
`

export function DatabaseOverview({
  dbName,
  onNewTable
}: {
  dbName: string
  onNewTable: () => void
}) {
  const { tables, loading, fetchTables, setCurrentTable, dropTable } = useTable()
  const { confirm, closeModal } = useModal()
  const setPane = useUiStore((s) => s.setPane)

  useEffect(() => {
    if (dbName) fetchTables(dbName)
  }, [dbName, fetchTables])

  const handleOpenTable = (tableName: string) => {
    setCurrentTable(tableName)
    setPane('table')
  }

  const handleDropTable = (tableName: string) => {
    confirm(
      'Eliminar tabla',
      'Seguro que deseas eliminar la tabla <b>' + tableName + '</b> y todos sus registros?',
      async () => {
        await dropTable(dbName, tableName)
        closeModal()
      }
    )
  }

  return (
    <PaneEl>
      <PaneHeader>
        <Title>Tablas en la base de datos</Title>
        <Button $variant="primary" $size="sm" onClick={onNewTable}>
          <Plus size={14} />
          Nueva tabla
        </Button>
      </PaneHeader>

      {tables.length === 0 && !loading && (
        <Empty>
          <Table2 size={40} strokeWidth={1.2} />
          <div>
            <EmptyTitle>Sin tablas</EmptyTitle>
            <EmptyText>
              Esta base de datos no tiene tablas todavia. Crea tu primera tabla para empezar a
              organizar datos.
            </EmptyText>
          </div>
          <Button $variant="primary" onClick={onNewTable}>
            <Plus size={15} />
            Crear primera tabla
          </Button>
        </Empty>
      )}

      {tables.length > 0 && (
        <TableList>
          {tables.map((t) => (
            <TableRow key={t.name} onClick={() => handleOpenTable(t.name)}>
              <TableIcon>
                <Table2 size={20} strokeWidth={1.5} />
              </TableIcon>
              <TableInfo>
                <TableName>{t.name}</TableName>
                <TableMeta>
                  {t.columns.length} {t.columns.length === 1 ? 'columna' : 'columnas'} ·{' '}
                  {t.rowCount} {t.rowCount === 1 ? 'registro' : 'registros'}
                </TableMeta>
              </TableInfo>
              <TableActions>
                <Button
                  $variant="primary"
                  $size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenTable(t.name)
                  }}
                >
                  <Eye size={13} />
                  Abrir
                </Button>
                <Button
                  $variant="danger"
                  $size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDropTable(t.name)
                  }}
                >
                  Eliminar
                </Button>
              </TableActions>
            </TableRow>
          ))}
        </TableList>
      )}
    </PaneEl>
  )
}
