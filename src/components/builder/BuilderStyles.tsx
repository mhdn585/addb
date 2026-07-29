import styled, { keyframes } from 'styled-components'
import { Check } from 'lucide-react'

const STEP_LABELS = ['Nombre', 'Columnas', 'Campos']

export const BuilderWrap = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  padding: 32px;
  overflow-y: auto;
  background: radial-gradient(
    560px 280px at 50% 0,
    ${({ theme }) => theme.accentGlowSoft},
    transparent 72%
  );
`

const StepIndicator = styled.div`
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 28px;
`

const StepTrack = styled.div`
  position: absolute;
  top: 15px;
  left: 36px;
  right: 36px;
  height: 2px;
  border-radius: 1px;
  background: ${({ theme }) => theme.borderSoft};
  overflow: hidden;
`

const StepTrackFill = styled.div<{ $progress: number }>`
  height: 100%;
  width: ${({ $progress }) => $progress * 100}%;
  border-radius: 1px;
  background: ${({ theme }) => theme.accent};
  transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1);
`

const StepItem = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 72px;
`

const StepDot = styled.div<{ $active: boolean; $done: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid
    ${({ $active, $done, theme }) =>
      $done || $active ? theme.accent : theme.borderSoft};
  background: ${({ $active, $done, theme }) =>
    $done ? theme.accent : $active ? theme.bg : theme.bgElev2};
  color: ${({ $active, $done, theme }) =>
    $done ? '#fff' : $active ? theme.accent : theme.textDim};
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease,
    box-shadow 0.2s ease;
  box-shadow: ${({ $active, theme }) =>
    $active ? `0 0 0 4px ${theme.accentDim}` : 'none'};

  svg {
    width: 15px;
    height: 15px;
  }
`

const StepLabel = styled.span<{ $active: boolean; $done: boolean }>`
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  white-space: nowrap;
  color: ${({ $active, $done, theme }) =>
    $active ? theme.accent : $done ? theme.text : theme.textDim};
  transition: color 0.2s ease;
`

const cardIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
`

export const BuilderCard = styled.div`
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  animation: ${cardIn} 0.3s ease backwards;
`

export const BuilderTitle = styled.h2`
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

export const BuilderDesc = styled.p`
  margin: 0 0 20px;
  font-size: 12.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.textDim};
`

export const BuilderActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
`

export const Kbd = styled.kbd`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bgHover};
  border: 1px solid ${({ theme }) => theme.borderSoft};
  border-bottom-width: 2px;
  border-radius: 4px;
  padding: 1px 6px;
`

export function StepIndicatorRow({ step }: { step: number }) {
  const progress = (step - 1) / (STEP_LABELS.length - 1)
  return (
    <StepIndicator>
      <StepTrack aria-hidden="true">
        <StepTrackFill $progress={progress} />
      </StepTrack>
      {STEP_LABELS.map((label, i) => {
        const num = i + 1
        const isDone = num < step
        const isActive = num === step
        return (
          <StepItem key={label} aria-current={isActive ? 'step' : undefined}>
            <StepDot $active={isActive} $done={isDone}>
              {isDone ? <Check /> : num}
            </StepDot>
            <StepLabel $active={isActive} $done={isDone}>{label}</StepLabel>
          </StepItem>
        )
      })}
    </StepIndicator>
  )
}
