import styled, { css } from 'styled-components'

interface ButtonProps {
  $variant?: 'default' | 'primary' | 'danger' | 'ghost'
  $size?: 'sm' | 'md'
}

export const Button = styled.button<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: ${({ theme }) => theme.bgElev2};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease,
    box-shadow 0.15s ease, transform 0.1s ease;

  svg {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
  }

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.bgHover};
    border-color: ${({ theme }) => theme.accent};
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 1px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ $variant, theme }) =>
    $variant === 'primary' &&
    css`
      background: ${theme.accent};
      border-color: ${theme.accent};
      color: #ffffff;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.14);

      &:hover:not(:disabled) {
        background: ${theme.accentHover};
        border-color: ${theme.accentHover};
        box-shadow: 0 3px 10px ${theme.accentGlow};
      }
    `}

  ${({ $variant, theme }) =>
    $variant === 'danger' &&
    css`
      background: transparent;
      border-color: ${theme.danger};
      color: ${theme.danger};

      &:hover:not(:disabled) {
        background: ${theme.danger};
        border-color: ${theme.danger};
        color: #ffffff;
        box-shadow: 0 3px 10px ${theme.dangerDim};
      }
    `}

  ${({ $variant, theme }) =>
    $variant === 'ghost' &&
    css`
      background: transparent;
      border-color: transparent;
      color: ${theme.textDim};

      &:hover:not(:disabled) {
        background: ${({ theme }) => theme.bgHover};
        border-color: transparent;
        color: ${({ theme }) => theme.text};
      }
    `}

  ${({ $size }) =>
    $size === 'sm' &&
    css`
      gap: 6px;
      padding: 4px 10px;
      font-size: 12px;

      svg {
        width: 13px;
        height: 13px;
      }
    `}
`
