import styled from 'styled-components'
import { ChevronRight } from 'lucide-react'

const Wrap = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: ${({ theme }) => theme.textDim};
  min-width: 0;
  flex: 1;
`

const Part = styled.span`
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &:last-child {
    color: ${({ theme }) => theme.text};
    font-weight: 500;
  }
`

const Sep = styled(ChevronRight)`
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  color: ${({ theme }) => theme.textDim};
  opacity: 0.5;
`

export function Breadcrumb({ parts }: { parts: string[] }) {
  return (
    <Wrap>
      {parts.map((part, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
          {i > 0 && <Sep />}
          <Part>{part}</Part>
        </span>
      ))}
    </Wrap>
  )
}
