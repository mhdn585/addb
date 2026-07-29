import styled from 'styled-components'

interface InputProps {
  $error?: boolean
}

export const Input = styled.input<InputProps>`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ $error, theme }) => ($error ? theme.danger : theme.border)};
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 13px;
  caret-color: ${({ theme }) => theme.accent};
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
  user-select: text;

  &::placeholder {
    color: ${({ theme }) => theme.textDim};
    opacity: 0.6;
  }

  &:hover:not(:disabled):not(:focus) {
    border-color: ${({ $error, theme }) => ($error ? theme.dangerHover : theme.accent)};
  }

  &:focus {
    outline: none;
    border-color: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
    box-shadow: 0 0 0 3px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:-webkit-autofill,
  &:-webkit-autofill:hover,
  &:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px ${({ theme }) => theme.bg} inset;
    -webkit-text-fill-color: ${({ theme }) => theme.text};
    caret-color: ${({ theme }) => theme.accent};
  }
`

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

export const FieldLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.textDim};
`

export const FieldHint = styled.p`
  margin: 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: ${({ theme }) => theme.textDim};
`

export const FieldError = styled.p`
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: ${({ theme }) => theme.danger};
  animation: fieldErrorIn 0.15s ease;

  @keyframes fieldErrorIn {
    from {
      opacity: 0;
      transform: translateY(-2px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`
