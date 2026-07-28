import styled from 'styled-components'

export const Badge = styled.span<{ $complete?: boolean }>`
  display: inline-block;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 3px;
  padding: 1px 6px;
  font-size: 10px;
  font-family: ${({ theme }) => theme.mono};
  color: ${({ theme, $complete }) => ($complete ? theme.ok : theme.textDim)};
  transition: color 0.2s, border-color 0.2s, background 0.2s;

  ${({ $complete, theme }) =>
    $complete &&
    `
    border-color: rgba(78, 201, 176, 0.4);
    background: rgba(78, 201, 176, 0.08);
  `}
`

export const Muted = styled.span`
  color: ${({ theme }) => theme.textDim};
`

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`
