import { useEffect, useCallback, useState } from 'react'
import styled from 'styled-components'
import { ArrowLeft, ArrowRight, Check, AlertTriangle, Loader2 } from 'lucide-react'
import { useBuilderStore } from '@/stores/builderStore'
import { useTable } from '@/hooks/useTable'
import { Button } from '@/styles/components/Button'
import { StepIndicatorRow, BuilderWrap, BuilderActions } from './BuilderStyles'
import { StepName } from './StepName'
import { StepCount } from './StepCount'
import { StepColumns } from './StepColumns'
import { IDENT_RE } from '@/utils/constants'
import { tableNameIssue } from '@/utils/validation'

const ActionsBar = styled(BuilderActions)`
  position: sticky;
  bottom: 0;
  z-index: 10;
  margin-top: 20px;
  padding: 16px 4px 8px;
  background: linear-gradient(
    to top,
    ${({ theme }) => theme.bg} 55%,
    ${({ theme }) => theme.bg}00 100%
  );
`

const ActionsRight = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const IssueMsg = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
  svg {
    width: 14px;
    height: 14px;
    color: ${({ theme }) => theme.warn};
    flex-shrink: 0;
  }
`

const Spinner = styled(Loader2)`
  animation: builderSpin 0.8s linear infinite;
  @keyframes builderSpin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`

function stepToNum(step: 'name' | 'count' | 'cols'): number {
  if (step === 'name') return 1
  if (step === 'count') return 2
  return 3
}

function numToStep(n: number): 'name' | 'count' | 'cols' {
  if (n <= 1) return 'name'
  if (n === 2) return 'count'
  return 'cols'
}

export function TableBuilder({ dbName, onDone }: { dbName: string; onDone: () => void }) {
  const {
    step,
    tableName,
    colCount,
    columns,
    setStep,
    setTableName,
    setColCount,
    setColumnName,
    setColumnType,
    openDropdownIndex,
    setOpenDropdown
  } = useBuilderStore()
  const [submitting, setSubmitting] = useState(false)
  const { createTable, setCurrentTable } = useTable()

  useEffect(() => {
    useBuilderStore.getState().reset()
  }, [])

  useEffect(() => {
    if (columns.length !== colCount) {
      useBuilderStore.getState().initColumns(colCount)
    }
  }, [colCount, columns.length])

  const trimmedName = tableName.trim()
  const validName = trimmedName.length > 0 && !tableNameIssue(tableName)

  const trimmedColNames = columns.map((c) => c.name.trim())
  const namedColumns = trimmedColNames.filter((n) => n.length > 0)
  const uniqueNames = new Set(namedColumns.map((n) => n.toLowerCase()))
  const hasDuplicates = namedColumns.length !== uniqueNames.size
  const validColumns =
    columns.length > 0 && trimmedColNames.every((n) => IDENT_RE.test(n)) && !hasDuplicates

  let colsIssue: string | null = null
  if (columns.length === 0) {
    colsIssue = 'Define al menos una columna.'
  } else if (trimmedColNames.some((n) => n.length === 0)) {
    colsIssue = 'Hay columnas sin nombre.'
  } else if (trimmedColNames.some((n) => !IDENT_RE.test(n))) {
    colsIssue = 'Hay nombres de columna invalidos.'
  } else if (hasDuplicates) {
    colsIssue = 'Hay nombres de columna duplicados.'
  }

  const stepNum = stepToNum(step)

  const handleNext = useCallback(() => {
    if (step === 'name' && validName) setStep('count')
    else if (step === 'count') setStep('cols')
  }, [step, validName, setStep])

  const handleBack = useCallback(() => {
    if (stepNum > 1) setStep(numToStep(stepNum - 1))
  }, [stepNum, setStep])

  const handleFinish = useCallback(async () => {
    if (!validName || !validColumns || submitting) return
    setSubmitting(true)
    const cols = columns.map((c) => ({
      name: c.name.trim(),
      type: c.type
    }))
    try {
      await createTable(dbName, trimmedName, cols)
      setCurrentTable(trimmedName)
      onDone()
    } catch {
      setSubmitting(false)
    }
  }, [
    validName,
    validColumns,
    submitting,
    columns,
    dbName,
    trimmedName,
    createTable,
    setCurrentTable,
    onDone
  ])

  return (
    <BuilderWrap>
      <StepIndicatorRow step={stepNum} />
      {step === 'name' && (
        <StepName value={tableName} onChange={setTableName} onNext={handleNext} />
      )}
      {step === 'count' && (
        <StepCount value={colCount} onChange={setColCount} onNext={handleNext} />
      )}
      {step === 'cols' && (
        <StepColumns
          columns={columns}
          openDropdownIndex={openDropdownIndex}
          onNameChange={(i, name) => setColumnName(i, name)}
          onTypeChange={(i, type) => setColumnType(i, type)}
          onToggleDropdown={setOpenDropdown}
          onFinish={handleFinish}
        />
      )}
      <ActionsBar>
        <Button $variant="ghost" onClick={handleBack} disabled={step === 'name' || submitting}>
          <ArrowLeft size={14} />
          Atras
        </Button>
        <ActionsRight>
          {step === 'cols' && colsIssue && (
            <IssueMsg>
              <AlertTriangle />
              {colsIssue}
            </IssueMsg>
          )}
          {step !== 'cols' ? (
            <Button
              $variant="primary"
              onClick={handleNext}
              disabled={(step === 'name' && !validName) || submitting}
            >
              Siguiente
              <ArrowRight size={14} />
            </Button>
          ) : (
            <Button
              $variant="primary"
              onClick={handleFinish}
              disabled={!validColumns || submitting}
            >
              {submitting ? <Spinner size={15} /> : <Check size={15} />}
              {submitting ? 'Creando...' : 'Crear tabla'}
            </Button>
          )}
        </ActionsRight>
      </ActionsBar>
    </BuilderWrap>
  )
}
