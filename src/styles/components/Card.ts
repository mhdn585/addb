import styled from 'styled-components'

export const Card = styled.div`
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  padding: 14px 16px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, transform 0.15s, box-shadow 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.bgElev2};
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
  }
`

export const CardTitle = styled.div`
  font-family: ${({ theme }) => theme.mono};
  font-weight: 600;
  margin-bottom: 6px;
  word-break: break-all;
`

export const CardMeta = styled.div`
  color: ${({ theme }) => theme.textDim};
  font-size: 11px;
`

export const CardActions = styled.div`
  margin-top: 10px;
  display: flex;
  gap: 8px;
`

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
`
