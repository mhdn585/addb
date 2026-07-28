import styled from 'styled-components'

const BreadcrumbNav = styled.nav`
  color: ${({ theme }) => theme.textDim};
  flex: 1;
  font-family: ${({ theme }) => theme.mono};
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const Sep = styled.span`
  margin: 0 6px;
  color: ${({ theme }) => theme.border};
`

export function Breadcrumb({ parts }: { parts: string[] }) {
  return (
    <BreadcrumbNav>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <Sep>/</Sep>}
          <span>{p}</span>
        </span>
      ))}
    </BreadcrumbNav>
  )
}
