import styled, { keyframes, css } from 'styled-components'
import type { DefaultTheme } from 'styled-components'

const stepPulse = (theme: DefaultTheme) => keyframes`
  0%, 100% {
    box-shadow: 0 0 0 4px ${theme.accentDim}, 0 0 10px ${theme.accentGlowSoft};
  }
  50% {
    box-shadow: 0 0 0 7px ${theme.accentDim}, 0 0 16px ${theme.accentGlowSoft};
  }
`

export const BuilderScroll = styled.div`
  flex: 1;
  overflow: auto;
  padding: 28px 24px 44px;
  min-height: 0;
  overscroll-behavior: contain;
  background:
    radial-gradient(820px 300px at 50% -120px, rgba(78, 161, 243, 0.075), transparent 70%),
    linear-gradient(rgba(255, 255, 255, 0.016) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.016) 1px, transparent 1px);
  background-size: auto, 28px 28px, 28px 28px;
`

export const Builder = styled.div`
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
`

export const BuilderSteps = styled.ol`
  display: flex;
  list-style: none;
  margin: 0 0 26px;
  padding: 0;
`

export const BuilderStep = styled.li<{ $active?: boolean; $done?: boolean }>`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;

  &:not(:first-child)::before {
    content: '';
    position: absolute;
    top: 12px;
    right: 50%;
    width: 100%;
    height: 2px;
    border-radius: 1px;
    background: ${({ $active, $done, theme }) =>
      $active || $done ? theme.accent : theme.borderSoft};
    box-shadow: ${({ $active, $done, theme }) =>
      $active || $done ? `0 0 8px ${theme.accentGlowSoft}` : 'none'};
    transition: background 0.3s ease, box-shadow 0.3s ease;
  }
`

export const StepDot = styled.span<{ $active?: boolean; $done?: boolean }>`
  position: relative;
  z-index: 1;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  font-weight: 600;
  border: 1px solid ${({ $active, $done, theme }) =>
    $active || $done ? theme.accent : theme.border};
  transition: background 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
  background: ${({ $active, $done, theme }) =>
    $active ? theme.accent : $done ? theme.accentDim : theme.bgElev2};
  color: ${({ $active, $done, theme }) =>
    $active ? '#fff' : $done ? theme.accent : theme.textDim};
  animation: ${({ $active, theme }) =>
    $active ? css`${stepPulse(theme)} 2.4s ease-in-out infinite` : 'none'};
`

export const StepLabel = styled.span<{ $active?: boolean; $done?: boolean }>`
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: ${({ $active, $done, theme }) =>
    $active ? theme.accent : $done ? theme.text : theme.textDim};
  transition: color 0.2s ease;
`

const checkSvg =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6.5L4.8 9L10 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

export function StepIndicator({ step, steps }: { step: string; steps: string[] }) {
  const idx = steps.indexOf(step)
  return (
    <BuilderSteps>
      {steps.map((s, i) => (
        <BuilderStep key={s} $active={i === idx} $done={i < idx}>
          <StepDot
            $active={i === idx}
            $done={i < idx}
            dangerouslySetInnerHTML={{ __html: i < idx ? checkSvg : String(i + 1) }}
          />
          <StepLabel $active={i === idx} $done={i < idx}>
            {s === 'name' ? 'Nombre' : s === 'count' ? 'Cantidad' : 'Esquema'}
          </StepLabel>
        </BuilderStep>
      ))}
    </BuilderSteps>
  )
}

export const BuilderField = styled.section<{ $active?: boolean; $locked?: boolean; $done?: boolean }>`
  position: relative;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 16px 18px 14px;
  margin-bottom: 14px;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease, filter 0.25s ease;

  &::before {
    content: '';
    position: absolute;
    left: -1px;
    top: 12px;
    bottom: 12px;
    width: 2px;
    border-radius: 2px;
    background: ${({ theme }) => theme.accent};
    box-shadow: 0 0 8px ${({ theme }) => theme.accentGlowSoft};
    opacity: ${({ $active }) => ($active ? 1 : 0)};
    transition: opacity 0.25s ease;
  }

  ${({ $active, theme }) =>
    $active &&
    `border-color: rgba(78, 161, 243, 0.55); box-shadow: 0 6px 20px rgba(0,0,0,0.28), 0 0 0 3px ${theme.accentDim};`}
  ${({ $locked }) =>
    $locked &&
    `opacity: 0.45; filter: saturate(0.6); pointer-events: none;`}
  ${({ $done }) =>
    $done &&
    `opacity: 0.8;`}
`

export const BuilderFieldHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
`

export const BuilderFieldLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: ${({ theme }) => theme.text};
`

export const BuilderHint = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
  white-space: nowrap;
`

export const BuilderNote = styled.p`
  margin: 8px 0 0;
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
`

export const FormActions = styled.div`
  margin-top: 18px;
  display: flex;
  gap: 10px;
`

export const BuilderKeys = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px dashed ${({ theme }) => theme.borderSoft};
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
`

export const Kbd = styled.kbd`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  line-height: 1.4;
  color: ${({ theme }) => theme.text};
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-bottom-width: 2px;
  border-radius: 3px;
  padding: 1px 5px;
`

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
  ${({ $complete }) =>
    $complete &&
    `
    border-color: rgba(78, 201, 176, 0.4);
    background: rgba(78, 201, 176, 0.08);
  `}
`

export const BuilderInput = styled.input`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 5px;
  padding: 9px 12px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 14px;
  user-select: text;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;

  &::placeholder {
    color: ${({ theme }) => theme.textDim};
    opacity: 0.6;
  }

  &:hover {
    border-color: #4d4d4d;
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentDim};
  }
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
