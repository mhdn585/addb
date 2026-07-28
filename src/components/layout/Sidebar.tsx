import { useRef, useEffect, useCallback, useState } from 'react'
import styled from 'styled-components'
import { useTableStore } from '@/stores/tableStore'
import { useUiStore } from '@/stores/uiStore'
import { useTable } from '@/hooks/useTable'
import { useModal } from '@/hooks/useModal'
import { Button } from '@/styles/components/Button'

interface GlowPosition {
  top: number
  height: number
  visible: boolean
}

const SidebarEl = styled.aside<{ $width: number }>`
  position: relative;
  z-index: 3;
  width: ${({ $width }) => $width}px;
  min-width: 180px;
  max-width: 420px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.bgElev};
  border-right: 1px solid ${({ theme }) => theme.border};
  min-height: 0;
`

const SidebarHead = styled.div`
  padding: 12px 12px 10px;
  border-bottom: 1px solid ${({ theme }) => theme.borderSoft};
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
`

const SidebarDb = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;

  svg {
    color: ${({ theme }) => theme.accent};
    flex-shrink: 0;
  }
`

const DbName = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-weight: 600;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const SidebarSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
`

const SectionLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px 6px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: ${({ theme }) => theme.textDim};
  flex-shrink: 0;
`

const TableNavList = styled.nav`
  display: flex;
  flex-direction: column;
  padding: 2px 0 12px;
`

const NavItem = styled.div<{ $active: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 30px 7px 14px;
  cursor: pointer;
  transition: background 0.12s ease;

  &::after {
    content: '';
    position: absolute;
    right: 0;
    top: 7px;
    bottom: 7px;
    width: 2px;
    border-radius: 2px 0 0 2px;
    background: ${({ theme }) => theme.accent};
    opacity: 0;
    transition: opacity 0.15s ease;
    pointer-events: none;
  }

  &:hover {
    background: ${({ theme }) => theme.bgHover};

    &::after {
      opacity: 0.35;
    }
  }

  ${({ $active, theme }) =>
    $active &&
    `
    background: ${theme.bgSelect};
    box-shadow: inset -18px 0 22px -16px ${theme.accentGlow};

    &::after {
      opacity: 0;
    }
  `}
`

const NavName = styled.div<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.mono};
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ $active }) => ($active ? '#fff' : 'inherit')};
`

const NavMeta = styled.div<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  color: ${({ $active, theme }) => ($active ? 'rgba(255,255,255,0.65)' : theme.textDim)};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const DelBtn = styled.button`
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.danger};
  cursor: pointer;
  font-size: 12px;
  line-height: 1;
  padding: 3px 5px;
  border-radius: 3px;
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

const GlowIndicator = styled.div<{ $top: number; $height: number; $visible: boolean }>`
  position: absolute;
  right: -1px;
  top: ${({ $top }) => $top}px;
  width: 2px;
  height: ${({ $height }) => $height}px;
  border-radius: 2px 0 0 2px;
  background: ${({ theme }) => theme.accent};
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: none;
  z-index: 4;
  box-shadow: 0 0 6px ${({ theme }) => theme.accentGlow},
    0 0 14px ${({ theme }) => theme.accentGlowSoft},
    5px 0 22px ${({ theme }) => theme.accentGlowSoft};
  transition: top 0.22s cubic-bezier(0.4, 0, 0.2, 1),
    height 0.22s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.18s ease;
`

const LoadingText = styled.p`
  color: ${({ theme }) => theme.textDim};
  padding: 8px 12px;
  margin: 0;
`

const Badge = styled.span`
  display: inline-block;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 3px;
  padding: 1px 6px;
  font-size: 10px;
  font-family: ${({ theme }) => theme.mono};
  color: ${({ theme }) => theme.textDim};
`

export function Sidebar({ dbName, onNewTable }: { dbName: string; onNewTable: () => void }) {
  const { tables, currentTable, loading, setCurrentTable, dropTable } = useTable()
  const sidebarWidth = useUiStore((s) => s.sidebarWidth)
  const { confirm, closeModal } = useModal()
  const sidebarRef = useRef<HTMLElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const [glow, setGlow] = useState<GlowPosition>({ top: 0, height: 0, visible: false })

  const positionGlow = useCallback(() => {
    const sidebar = sidebarRef.current
    const section = sectionRef.current
    const nav = navRef.current
    if (!sidebar || !section || !nav) {
      setGlow((g) => (g.visible ? { top: 0, height: 0, visible: false } : g))
      return
    }
    const active = nav.querySelector('[data-active="true"]') as HTMLElement | null
    if (!active) {
      setGlow((g) => (g.visible ? { top: 0, height: 0, visible: false } : g))
      return
    }
    const itemRect = active.getBoundingClientRect()
    const sectionRect = section.getBoundingClientRect()
    const sidebarRect = sidebar.getBoundingClientRect()
    const top = Math.max(itemRect.top, sectionRect.top)
    const bottom = Math.min(itemRect.bottom, sectionRect.bottom)
    if (bottom - top < 2) {
      setGlow((g) => (g.visible ? { top: 0, height: 0, visible: false } : g))
      return
    }
    const nextTop = top - sidebarRect.top
    const nextHeight = bottom - top
    setGlow((g) => {
      if (
        g.visible &&
        Math.abs(g.top - nextTop) < 0.5 &&
        Math.abs(g.height - nextHeight) < 0.5
      ) {
        return g
      }
      return { top: nextTop, height: nextHeight, visible: true }
    })
  }, [])

  useEffect(() => {
    positionGlow()
    const section = sectionRef.current
    const onScroll = () => positionGlow()
    if (section) section.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (section) section.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [positionGlow, tables, currentTable])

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
    <SidebarEl ref={sidebarRef} $width={sidebarWidth}>
      <SidebarHead>
        <SidebarDb>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
            <ellipse cx="8" cy="3.2" rx="5.6" ry="2" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M2.4 3.2v9.6c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2V3.2"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <path d="M2.4 8c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <DbName title={dbName}>{dbName}</DbName>
        </SidebarDb>
        <Button $variant="primary" $size="sm" onClick={onNewTable}>
          + Nueva tabla
        </Button>
      </SidebarHead>
      <SidebarSection ref={sectionRef}>
        <SectionLabel>
          <span>Tablas</span>
          <Badge>{tables.length}</Badge>
        </SectionLabel>
        <TableNavList ref={navRef}>
          {tables.length === 0 && (
            <LoadingText>{loading ? 'Cargando tablas...' : 'Sin tablas'}</LoadingText>
          )}
          {tables.map((t) => (
            <NavItem
              key={t.name}
              $active={t.name === currentTable}
              data-active={t.name === currentTable}
              onClick={() => setCurrentTable(t.name)}
            >
              <NavName $active={t.name === currentTable}>{t.name}</NavName>
              <NavMeta $active={t.name === currentTable}>
                {t.columns.length} cols · {t.rowCount} regs
              </NavMeta>
              <DelBtn
                onClick={(e) => {
                  e.stopPropagation()
                  handleDropTable(t.name)
                }}
                title="Eliminar tabla"
              >
                ×
              </DelBtn>
            </NavItem>
          ))}
        </TableNavList>
      </SidebarSection>
      <GlowIndicator $top={glow.top} $height={glow.height} $visible={glow.visible} />
    </SidebarEl>
  )
}
