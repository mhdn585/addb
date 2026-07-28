import { useCallback, useRef, useEffect, useState } from 'react'
import styled from 'styled-components'
import {
  BuilderScroll, Builder, StepIndicator, BuilderField, FormActions, BuilderKeys, Kbd, VisuallyHidden
} from './BuilderStyles'
import { StepName } from './StepName'
import { StepCount } from './StepCount'
import { StepColumns } from './StepColumns'
import { useBuilderStore } from '@/stores/builderStore'
import { useTable } from '@/hooks/useTable'
import { useToast } from '@/hooks/useToast'
import { useUiStore } from '@/stores/uiStore'
import { useTableStore } from '@/stores/tableStore'
import { Button } from '@/styles/components/Button'
import type { ColumnDef } from '@/types/table'

const PaneEl = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  min-width: 0;
`

const PaneHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 20px;
  background: ${({ theme }) => theme.bgElev};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  flex-shrink: 0;
`

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  h2 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    font-family: ${({ theme }) => theme.mono};
  }
`

const PaneMeta = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
`

const BUILDER_STEPS = ['name', 'count', 'cols']
const STEP_LABELS: Record<string, string> = {
  name: 'Nombre de la tabla',
  count: 'Cantidad de columnas',
  cols: 'Esquema de columnas'
}

export function TableBuilder({ dbName }: { dbName: string }) {
  const { step, setStep, columns: builderCols, tableName, colCount, initColumns, reset } =
    useBuilderStore()
  const { createTable } = useTable()
  const { showToast } = useToast()
  const setPane = useUiStore((s) => s.setPane)
  const setCurrentTable = useTableStore((s) => s.setCurrentTable)
  const [submitted, setSubmitted] = useState(false)

  const stepIdx = BUILDER_STEPS.indexOf(step)
  const fieldRefs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const el = fieldRefs.current[stepIdx]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [step, stepIdx])

  const handleCreate = useCallback(async () => {
    if (!tableName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
      showToast('Nombre de tabla invalido.', 'error')
      setStep('name')
      return
    }
    if (builderCols.length === 0) {
      showToast('Debe definir al menos una columna.', 'error')
      return
    }

    const incomplete = builderCols.find((c) => c.state !== 'done')
    if (incomplete) {
      showToast('Complete todas las columnas antes de crear la tabla.', 'error')
      return
    }

    const columns: ColumnDef[] = builderCols.map((c) => ({
      name: c.name,
      type: c.type
    }))

    setSubmitted(true)
    try {
      await createTable(dbName, tableName, columns)
      reset()
      setCurrentTable(tableName)
      setPane('table')
    } catch {
      setSubmitted(false)
    }
  }, [tableName, builderCols, createTable, dbName, reset, setCurrentTable, setPane, showToast, setStep])

  const handleCancel = () => {
    reset()
    if (useTableStore.getState().currentTable) {
      setPane('table')
    } else {
      setPane('empty')
    }
  }

  const onNameNext = () => {
    initColumns(colCount)
  }

  const onCountNext = () => {
    initColumns(colCount)
  }

  return (
    <PaneEl>
      <PaneHead>
        <TitleGroup>
          <h2>Crear tabla</h2>
          <PaneMeta>
            Paso {stepIdx + 1} de 3 &middot; {STEP_LABELS[step]}
          </PaneMeta>
        </TitleGroup>
        <Button $variant="ghost" onClick={handleCancel}>
          Cancelar
        </Button>
      </PaneHead>

      <BuilderScroll>
        <Builder>
          <StepIndicator step={step} steps={BUILDER_STEPS} />

          <BuilderField ref={(el) => { fieldRefs.current[0] = el }} $active={step === 'name'} $locked={step !== 'name'} $done={BUILDER_STEPS.indexOf(step) > 0}>
            <StepName onNext={onNameNext} />
          </BuilderField>

          <BuilderField ref={(el) => { fieldRefs.current[1] = el }} $active={step === 'count'} $locked={BUILDER_STEPS.indexOf(step) < 1} $done={BUILDER_STEPS.indexOf(step) > 1}>
            <StepCount onNext={onCountNext} />
          </BuilderField>

          <BuilderField ref={(el) => { fieldRefs.current[2] = el }} $active={step === 'cols'} $locked={BUILDER_STEPS.indexOf(step) < 2}>
            <StepColumns onSubmit={handleCreate} />
          </BuilderField>

          <FormActions>
            <Button $variant="primary" onClick={handleCreate} disabled={submitted}>
              Crear tabla
            </Button>
          </FormActions>

          <BuilderKeys aria-hidden="true">
            <span><Kbd>Enter</Kbd> avanzar</span>
            <span><Kbd>&uarr;</Kbd> <Kbd>&darr;</Kbd> elegir tipo</span>
            <span><Kbd>Esc</Kbd> cerrar lista</span>
          </BuilderKeys>

          <VisuallyHidden aria-live="polite">
            Paso {stepIdx + 1} de 3: {STEP_LABELS[step]}
          </VisuallyHidden>
        </Builder>
      </BuilderScroll>
    </PaneEl>
  )
}
