import styled, { css } from 'styled-components'

type BadgeVariant = 'default' | 'accent' | 'danger'

interface BadgeProps {
  $variant?: BadgeVariant
}

export const Badge = styled.span<BadgeProps>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.2px;
  white-space: nowrap;
  flex-shrink: 0;
  user-select: none;
  border-radius: 4px;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;

  ${({ $variant = 'default', theme }) => {
    const palette = {
      default: {
        background: theme.bgHover,
        color: theme.textDim,
        borderColor: theme.borderSoft
      },
      accent: {
        background: theme.accentDim,
        color: theme.accent,
        borderColor: theme.accent
      },
      danger: {
        background: theme.dangerDim,
        color: theme.danger,
        borderColor: theme.danger
      }
    }[$variant]
    return css`
      background: ${palette.background};
      color: ${palette.color};
      border-color: ${palette.borderColor};
    `
  }}
`
