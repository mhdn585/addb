import { useRef, useCallback, useEffect } from 'react'
import styled from 'styled-components'
import { Database, Table2, Plus, Trash2, ChevronLeft, PanelRightClose } from 'lucide-react'
import { useTableStore } from '@/stores/tableStore'
import { useUiStore } from '@/stores/uiStore'
import { useTable } from '@/hooks/useTable'
import { useModal } from '@/hooks/useModal'
import { Button } from '@/styles/components/Button'

const SidebarEl = styled.aside<{ $width: number; $collapsed: boolean }>`
  position: relative;
  z-index: 3;
  width: ${({ $collapsed, $width }) => ($collapsed ? '48px' : $width + 'px')};
  min-width: ${({ $collapsed }) => ($collapsed ? '48px' : '180px')};
  max-width: ${({ $collapsed }) => ($collapsed ? '48px' : '420px')};
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.bgElev};
  border-right: 1px solid ${({ theme }) => theme.border};
  min-height: 0;
  transition: width 0.25s ease, min-width 0.25s ease;
  overflow: hidden;
`

const SidebarHead = styled.div<{ $collapsed: boolean }>`
  padding: ${({ $collapsed }) => ($collapsed ? '8px' : '14px 14px 12px')};
  border-bottom: 1px solid ${({ theme }) => theme.borderSoft};
  display: flex;
  flex-direction: ${({ $collapsed }) => ($collapsed ? 'column' : 'column')};
  gap: 10px;
  flex-shrink: 0;
  align-items: ${({ $collapsed }) => ($collapsed ? 'center' : 'stretch')};
`

const SidebarTopRow = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'space-between')};
  min-width: 0;
`

const SidebarDb = styled.div<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'flex')};
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: ${({ theme }) => theme.accent};
`

const DbName = styled.span`
  font-weight: 600;
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.text};
`

const CollapseBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.textDim};
  width: 26px;
  height: 26px;
  border-radius: 5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;

  svg { width: 16px; height: 16px; }

  &:hover {
    background: ${({ theme }) => theme.bgHover};
    color: ${({ theme }) => theme.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
`

const SidebarSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
`

const SectionLabel = styled.div<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'flex')};
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 6px;
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: ${({ theme }) => theme.textDim};
  flex-shrink: 0;
`

const TableNavList = styled.nav<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: column;
  padding: 4px 0 12px;
  align-items: ${({ $collapsed }) => ($collapsed ? 'center' : 'stretch')};
`

const NavItem = styled.div<{ $active: boolean; $collapsed: boolean }>`
  position: relative;
  display: flex;
  flex-direction: ${({ $collapsed }) => ($collapsed ? 'column' : 'column')};
  gap: 2px;
  padding: ${({ $collapsed }) => ($collapsed ? '8px 0' : '8px 12px 8px 14px')};
  cursor: pointer;
  transition: background 0.12s ease;
  border-radius: ${({ $collapsed }) => ($collapsed ? '6px' : '0')};
  margin: ${({ $collapsed }) => ($collapsed ? '2px 6px' : '0')};
  align-items: ${({ $collapsed }) => ($collapsed ? 'center' : 'stretch')};
  width: ${({ $collapsed }) => ($collapsed ? '36px' : 'auto')};

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: ${({ theme }) => theme.accent};
    opacity: ${({ $active }) => ($active ? 1 : 0)};
    transition: opacity 0.15s ease;
    pointer-events: none;
  }

  &:hover {
    background: ${({ $collapsed, theme }) => ($collapsed ? theme.bgHover : theme.bgHover)};
    border-radius: ${({ $collapsed }) => ($collapsed ? '6px' : '0')};
  }

  ${({ $active, theme, $collapsed }) =>
    $active && !$collapsed && `
    background: ${theme.bgSelect};
    &:hover { background: ${theme.bgSelectHover}; }
  `}

  ${({ $active, theme, $collapsed }) =>
    $active && $collapsed && `
    background: ${theme.bgSelect};
    color: ${theme.accent};
    &:hover { background: ${theme.bgSelectHover}; }
  `}
`

const NavName = styled.span<{ $active: boolean; $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ $active }) => ($active ? 'inherit' : 'inherit')};
`

const NavMeta = styled.span<{ $active: boolean; $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  font-size: 10.5px;
  color: ${({ $active, theme }) => ($active ? theme.accent : theme.textDim)};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const DelBtn = styled.button<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'flex')};
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.danger};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  opacity: 0;
  transition: opacity 0.12s, background 0.12s;

  ${NavItem}:hover & {
    opacity: 1;
  }

  &:hover {
    background: ${({ theme }) => theme.dangerDim};
    color: ${({ theme }) => theme.dangerHover};
  }
`

const LoadingText = styled.p<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  color: ${({ theme }) => theme.textDim};
  padding: 8px 14px;
  margin: 0;
  font-size: 12px;
`

const NavIcon = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ $active, theme }) => ($active ? theme.accent : theme.textDim)};
  svg { width: 16px; height: 16px; }
`

const ActionBtnWrap = styled.div<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
`

export function Sidebar({ dbName, onNewTable }: { dbName: string; onNewTable: () => void }) {
  const { tables, currentTable, loading, setCurrentTable, dropTable } = useTable()
  const sidebarWidth = useUiStore((s) => s.sidebarWidth)
  const setSidebarWidth = useUiStore((s) => s.setSidebarWidth)
  const { confirm, closeModal } = useModal()
  const sectionRef = useRef<HTMLDivElement>(null)

  const collapsed = sidebarWidth <= 72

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

  const toggleCollapse = useCallback(() => {
    setSidebarWidth(collapsed ? 240 : 52)
  }, [collapsed, setSidebarWidth])

  return (
    <SidebarEl $width={sidebarWidth} $collapsed={collapsed}>
      <SidebarHead $collapsed={collapsed}>
        <SidebarTopRow $collapsed={collapsed}>
          <SidebarDb $collapsed={collapsed}>
            <Database size={16} strokeWidth={1.5} />
            <DbName title={dbName}>{dbName}</DbName>
          </SidebarDb>
          <CollapseBtn onClick={toggleCollapse} title={collapsed ? 'Expandir panel' : 'Colapsar panel'}>
            {collapsed ? <PanelRightClose size={16} /> : <ChevronLeft size={16} />}
          </CollapseBtn>
        </SidebarTopRow>
        <ActionBtnWrap $collapsed={collapsed}>
          <Button $variant="primary" $size="sm" onClick={onNewTable}>
            <Plus size={13} />
            Nueva tabla
          </Button>
        </ActionBtnWrap>
      </SidebarHead>
      <SidebarSection ref={sectionRef}>
        <SectionLabel $collapsed={collapsed}>
          <span>Tablas</span>
          {!collapsed && <span style={{ color: 'inherit' }}>{tables.length}</span>}
        </SectionLabel>
        <TableNavList $collapsed={collapsed}>
          {tables.length === 0 && (
            <LoadingText $collapsed={collapsed}>
              {loading ? 'Cargando tablas...' : 'Sin tablas'}
            </LoadingText>
          )}
          {tables.map((t) => (
            <NavItem
              key={t.name}
              $active={t.name === currentTable}
              $collapsed={collapsed}
              onClick={() => setCurrentTable(t.name)}
              title={collapsed ? t.name : undefined}
            >
              <NavIcon $active={t.name === currentTable}>
                <Table2 size={16} strokeWidth={1.5} />
              </NavIcon>
              <NavName $active={t.name === currentTable} $collapsed={collapsed}>
                {t.name}
              </NavName>
              <NavMeta $active={t.name === currentTable} $collapsed={collapsed}>
                {t.columns.length} cols · {t.rowCount} regs
              </NavMeta>
              <DelBtn
                $collapsed={collapsed}
                onClick={(e) => {
                  e.stopPropagation()
                  handleDropTable(t.name)
                }}
                title="Eliminar tabla"
              >
                <Trash2 size={13} />
              </DelBtn>
            </NavItem>
          ))}
        </TableNavList>
      </SidebarSection>
    </SidebarEl>
  )
}
