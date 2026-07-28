import { useCallback } from 'react'
import styled from 'styled-components'
import { Button } from '@/styles/components/Button'
import { useModal } from '@/hooks/useModal'
import type { TableInfo } from '@/types/table'

const Scroll = styled.div`
  flex: 1;
  overflow: auto;
  min-height: 0;
  padding: 28px 24px 44px;
  overscroll-behavior: contain;
  background:
    radial-gradient(820px 300px at 50% -120px, rgba(78, 161, 243, 0.075), transparent 70%),
    linear-gradient(rgba(255, 255, 255, 0.016) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.016) 1px, transparent 1px);
  background-size: auto, 28px 28px, 28px 28px;
`

const Wrapper = styled.div`
  max-width: 680px;
  margin: 0 auto;
  width: 100%;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
`

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`

const H1 = styled.h1`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
  display: flex;
  align-items: center;
  gap: 10px;
`

const DbName = styled.span`
  font-family: ${({ theme }) => theme.mono};
`

const CountBadge = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.accentDim};
  border: 1px solid rgba(78, 161, 243, 0.3);
  border-radius: 10px;
  padding: 2px 9px;
`

const Subtitle = styled.p`
  margin: 0;
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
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
  padding: 12px 14px;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;

  &:hover {
    border-color: rgba(78, 161, 243, 0.4);
    background: ${({ theme }) => theme.bgElev2};
  }
`

const TName = styled.span`
  flex: 1;
  font-family: ${({ theme }) => theme.mono};
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const TInfo = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  color: ${({ theme }) => theme.textDim};
  white-space: nowrap;
  flex-shrink: 0;
`

const Actions = styled.div`
  display: flex;
  gap: 6px;
  flex-shrink: 0;
`

const DeleteBtn = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.danger};
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 4px 6px;
  border-radius: 4px;
  opacity: 0;
  transition: opacity 0.12s, background 0.12s;

  ${TableRow}:hover & {
    opacity: 0.7;
  }
  &:hover {
    opacity: 1 !important;
    background: ${({ theme }) => theme.dangerDim};
  }
`

const EmptyText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.textDim};
  padding: 40px 20px;
  margin: 0;
  font-size: 12px;
`

interface Props {
  dbName: string
  tables: TableInfo[]
  onOpenTable: (name: string) => void
  onDeleteTable: (name: string) => void
  onCreateTable: () => void
}

export function DatabaseOverview({ dbName, tables, onOpenTable, onDeleteTable, onCreateTable }: Props) {
  const { confirm, closeModal } = useModal()

  const handleDelete = useCallback(
    (name: string) => {
      confirm(
        'Eliminar tabla',
        `Seguro que deseas eliminar la tabla <b>${name}</b> y todos sus registros?`,
        async () => {
          await onDeleteTable(name)
          closeModal()
        }
      )
    },
    [confirm, closeModal, onDeleteTable]
  )

  const handleDoubleClick = useCallback(
    (name: string) => {
      onOpenTable(name)
    },
    [onOpenTable]
  )

  return (
    <Scroll>
      <Wrapper>
        <Header>
          <TitleGroup>
            <H1>
              <DbName title={dbName}>{dbName}</DbName>
              <CountBadge>{tables.length}</CountBadge>
            </H1>
            <Subtitle>
              {tables.length === 1 ? '1 tabla' : `${tables.length} tablas`}
              {' '}en la base de datos
            </Subtitle>
          </TitleGroup>
          <Button $variant="primary" onClick={onCreateTable}>
            + Nueva tabla
          </Button>
        </Header>

        {tables.length === 0 ? (
          <EmptyText>No hay tablas en esta base de datos.</EmptyText>
        ) : (
          <TableList>
            {tables.map((t) => (
              <TableRow
                key={t.name}
                title={`Haz doble clic para abrir "${t.name}"`}
                onDoubleClick={() => handleDoubleClick(t.name)}
              >
                <TName>{t.name}</TName>
                <TInfo>
                  {t.columns.length} col{t.columns.length !== 1 ? 's' : ''} · {t.rowCount} reg
                  {t.rowCount !== 1 ? 's' : ''}
                </TInfo>
                <Actions>
                  <Button $size="sm" onClick={() => onOpenTable(t.name)}>
                    Ver
                  </Button>
                  <DeleteBtn
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(t.name)
                    }}
                    title="Eliminar tabla"
                  >
                    ×
                  </DeleteBtn>
                </Actions>
              </TableRow>
            ))}
          </TableList>
        )}
      </Wrapper>
    </Scroll>
  )
}
