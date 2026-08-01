import styled from 'styled-components'
import { Database, Plus, Home, Monitor, Moon } from 'lucide-react'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { Button } from '@/styles/components/Button'

const TopbarEl = styled.header`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 18px;
  height: 46px;
  background: ${({ theme }) => theme.bg};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  flex-shrink: 0;
  z-index: 10;
`

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  cursor: default;
  color: ${({ theme }) => theme.accent};
`

const BrandName = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  letter-spacing: -0.2px;
`

const BrandAccent = styled.span`
  color: ${({ theme }) => theme.accent};
  font-weight: 700;
`

const BrandTag = styled.span`
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bgHover};
  border-radius: 3px;
  padding: 2px 5px;
  white-space: nowrap;
`

const TopbarActions = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  margin-left: auto;
`

const IconBtn = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${({ $active, theme }) => ($active ? theme.bgHover : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.accent : theme.textDim)};
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover {
    background: ${({ theme }) => theme.bgHover};
    color: ${({ theme }) => theme.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 1px;
  }
`

export function Topbar({
  breadcrumbParts,
  onHome,
  onNewTable,
  showNewTable,
  themeMode,
  onToggleTheme
}: {
  breadcrumbParts: string[]
  onHome: () => void
  onNewTable: () => void
  showNewTable: boolean
  themeMode: 'light' | 'dark'
  onToggleTheme: () => void
}) {
  return (
    <TopbarEl>
      <Brand>
        <Database size={20} strokeWidth={1.5} />
        <BrandName>
          Order<BrandAccent>-SQL</BrandAccent>
        </BrandName>
        <BrandTag>v2.0</BrandTag>
      </Brand>
      <Breadcrumb parts={breadcrumbParts} />
      <TopbarActions>
        {showNewTable && (
          <Button $variant="primary" $size="sm" onClick={onNewTable}>
            <Plus size={14} />
            Nueva tabla
          </Button>
        )}
        <IconBtn onClick={onHome} title="Volver al inicio">
          <Home size={18} strokeWidth={1.5} />
        </IconBtn>
        <IconBtn
          onClick={onToggleTheme}
          $active={themeMode === 'dark'}
          title={themeMode === 'light' ? 'Modo oscuro' : 'Modo claro'}
        >
          {themeMode === 'light' ? (
            <Moon size={18} strokeWidth={1.5} />
          ) : (
            <Monitor size={18} strokeWidth={1.5} />
          )}
        </IconBtn>
      </TopbarActions>
    </TopbarEl>
  )
}
