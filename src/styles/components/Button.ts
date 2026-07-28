import styled, { css } from 'styled-components'

interface ButtonProps {
  $variant?: 'default' | 'primary' | 'danger' | 'ghost'
  $size?: 'sm' | 'md'
}

export const Button = styled.button<ButtonProps>`
  background: ${({ theme }) => theme.bgElev2};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  padding: 6px 12px;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
  transition: border-color 0.15s, background 0.15s, color 0.15s, transform 0.05s;

  &:hover { border-color: ${({ theme }) => theme.accent}; }
  &:active { transform: translateY(1px); }
  &:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; outline-offset: 1px; }
  &:disabled { opacity: 0.45; cursor: not-allowed; }

  ${({ $variant, theme }) =>
    $variant === 'primary' && css`
      background: ${theme.accent};
      color: #fff;
      border-color: ${theme.accent};
      &:hover { background: ${theme.accentHover}; border-color: ${theme.accentHover}; }
    `}

  ${({ $variant, theme }) =>
    $variant === 'danger' && css`
      background: transparent;
      color: ${theme.danger};
      border-color: ${theme.danger};
      &:hover { background: ${theme.danger}; color: #fff; }
    `}

  ${({ $variant }) =>
    $variant === 'ghost' && css`
      background: transparent;
    `}

  ${({ $size }) =>
    $size === 'sm' && css`
      padding: 3px 9px;
      font-size: 11px;
    `}
`

export const BtnLink = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.accent};
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: color 0.15s, background 0.15s;

  &:hover {
    color: ${({ theme }) => theme.accentHover};
    background: ${({ theme }) => theme.accentDim};
  }
`
