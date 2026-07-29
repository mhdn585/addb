import styled from 'styled-components'

export const Card = styled.article`
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  padding: 18px;
  transition: all 0.2s ease;
  box-shadow: ${({ theme }) =>
    theme.bg === '#ffffff' ? '0 1px 3px rgba(0,0,0,0.06)' : '0 1px 3px rgba(0,0,0,0.2)'};

  &:hover {
    box-shadow: ${({ theme }) =>
      theme.bg === '#ffffff'
        ? '0 4px 12px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06)'
        : '0 4px 12px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.2)'};
  }
`

export const CardTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

export const CardMeta = styled.span`
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
`

export const CardActions = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`
