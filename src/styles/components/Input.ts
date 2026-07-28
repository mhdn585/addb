import styled from 'styled-components'

export const Input = styled.input`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  padding: 8px 10px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 13px;
  user-select: text;

  &::placeholder { color: ${({ theme }) => theme.textDim}; opacity: 0.6; }
  &:hover { border-color: #4d4d4d; }
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentDim};
  }
`

export const BuilderInput = styled(Input)`
  border-radius: 5px;
  padding: 9px 12px;
  font-size: 14px;
`
