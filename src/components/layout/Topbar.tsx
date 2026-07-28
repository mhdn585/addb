import styled from 'styled-components'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { Button, BtnLink } from '@/styles/components/Button'

const TopbarEl = styled.header`
display: flex;
align-items: center;
gap: 16px;
padding: 0 16px;
height: 42px;
background: ${({ theme }) => theme.bgElev};
border-bottom: 1px solid ${({ theme }) => theme.border};
flex-shrink: 0;
position: relative;
z-index: 10;
&::after {
content: '';
position: absolute;
bottom: -1px;
left: 0;
right: 0;
height: 1px;
background: linear-gradient(90deg, transparent, ${({ theme }) => theme.accentGlowSoft} 30%, ${({ theme }) => theme.accentGlowSoft} 70%, transparent);
opacity: 0.45;
pointer-events: none;
}
`
const Brand = styled.div`
display: flex;
align-items: center;
gap: 9px;
flex-shrink: 0;
cursor: default;
`
const BrandIcon = styled.span`
display: flex;
color: ${({ theme }) => theme.accent};
flex-shrink: 0;
filter: drop-shadow(0 0 4px ${({ theme }) => theme.accentGlowSoft});
transition: filter 0.2s ease, transform 0.2s ease;
${Brand}:hover & {
filter: drop-shadow(0 0 8px ${({ theme }) => theme.accentGlow});
transform: translateY(-1px);
}
`
const BrandName = styled.span`
font-family: ${({ theme }) => theme.mono};
font-size: 13px;
font-weight: 600;
letter-spacing: 0.3px;
color: ${({ theme }) => theme.text};
white-space: nowrap;
`
const BrandAccent = styled.span`color: ${({ theme }) => theme.accent};`
const BrandTag = styled.span`
font-family: ${({ theme }) => theme.mono};
font-size: 9px;
font-weight: 600;
letter-spacing: 0.6px;
color: ${({ theme }) => theme.textDim};
background: ${({ theme }) => theme.bg};
border: 1px solid ${({ theme }) => theme.borderSoft};
border-radius: 3px;
padding: 2px 6px;
white-space: nowrap;
`
const TopbarActions = styled.div`
display: flex;
align-items: center;
gap: 8px;
flex-shrink: 0;
`
const HomeLink = styled(BtnLink)`
display: inline-flex;
align-items: center;
gap: 6px;
font-size: 12px;
svg { flex-shrink: 0; transition: transform 0.18s ease; }
&:hover svg { transform: translateY(-1px); }
`

export function Topbar({
  breadcrumbParts,
  onHome,
  onNewTable,
  showNewTable
}: {
  breadcrumbParts: string[]
  onHome: () => void
  onNewTable: () => void
  showNewTable: boolean
}) {
  return (
    <TopbarEl>
      <Brand>
        <BrandIcon>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <ellipse cx="8" cy="3.2" rx="5.6" ry="2" stroke="currentColor" strokeWidth="1.3" />
            <path d="M2.4 3.2v9.6c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2V3.2" stroke="currentColor" strokeWidth="1.3" />
            <path d="M2.4 8c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </BrandIcon>
        <BrandName>
          gestor<BrandAccent>-db</BrandAccent>
        </BrandName>
        <BrandTag>v2.0</BrandTag>
      </Brand>
      <Breadcrumb parts={breadcrumbParts} />
      <TopbarActions>
        {showNewTable && (
          <Button $variant="primary" $size="sm" onClick={onNewTable}>
            + Nueva tabla
          </Button>
        )}
        <HomeLink onClick={onHome} title="Volver al inicio">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M2.5 6.5L7 2.5l4.5 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.5 5.8v5.7h7V5.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Inicio
        </HomeLink>
      </TopbarActions>
    </TopbarEl>
  )
}
