import { useCallback, useEffect, useMemo, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import {
  Package,
  Key,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  ArrowLeft,
  Loader2
} from 'lucide-react'
import { BuilderWrap, BuilderCard, BuilderTitle, BuilderDesc, Kbd } from './BuilderStyles'
import { Input, Field, FieldLabel, FieldHint, FieldError } from '@/styles/components/Input'
import { Badge } from '@/styles/components/Misc'
import { Button } from '@/styles/components/Button'
import { useInventory } from '@/hooks/useInventory'
import { evaluateInventoryDraft } from '@/stores/inventoryStore'

const cardIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
`

const rowIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`

const popIn = keyframes`
  from { opacity: 0.35; transform: translateY(3px); }
  to { opacity: 1; transform: none; }
`

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

const Spinner = styled(Loader2)`
  animation: ${spin} 0.8s linear infinite;
`

const HeadRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
`

const HeadIcon = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.okDim};
  color: ${({ theme }) => theme.ok};
  flex-shrink: 0;
  animation: ${cardIn} 0.3s ease backwards;
`

const HeadText = styled.div`
  min-width: 0;
  flex: 1;
`

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`

const HeadDesc = styled(BuilderDesc)`
  margin-bottom: 0;
`

const SchemaStrip = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 10px 14px;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 11.5px;
  animation: ${cardIn} 0.3s ease backwards;
  animation-delay: 40ms;
`

const SchemaCol = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${({ theme }) => theme.text};
  svg {
    width: 11px;
    height: 11px;
    color: ${({ theme }) => theme.warn};
  }
`

const SchemaType = styled.span`
  font-size: 9px;
  letter-spacing: 0.4px;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bgHover};
  border-radius: 3px;
  padding: 1px 5px;
`

const SchemaSep = styled.span`
  color: ${({ theme }) => theme.textDim};
  opacity: 0.4;
`

const NameCard = styled(BuilderCard)`
  animation-delay: 80ms;
`

const InputWrap = styled.div`
  position: relative;
`

const NameInput = styled(Input)`
  font-family: ${({ theme }) => theme.mono};
  font-size: 14px;
  padding-right: 40px;
`

const ValidIcon = styled.span<{ $show: boolean }>`
  position: absolute;
  right: 12px;
  top: 50%;
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.ok};
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transform: translateY(-50%) scale(${({ $show }) => ($show ? 1 : 0.5)});
  transition:
    opacity 0.2s ease,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  pointer-events: none;
  svg {
    width: 16px;
    height: 16px;
  }
`

const ListCard = styled(BuilderCard)`
  margin-top: 14px;
  animation-delay: 120ms;
`

const ListHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`

const ListTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const ListCount = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
`

const ColHeader = styled.div`
  display: grid;
  grid-template-columns: 34px 1fr 110px 34px;
  gap: 10px;
  padding: 0 8px 8px;
  @media (max-width: 520px) {
    grid-template-columns: 28px 1fr 84px 30px;
  }
`

const ColHeadCell = styled.span<{ $align?: 'right' }>`
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: ${({ $align }) => ($align === 'right' ? 'flex-end' : 'flex-start')};
  font-family: ${({ theme }) => theme.mono};
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${({ theme }) => theme.textDim};
`

const TypeTag = styled.span`
  font-size: 8.5px;
  letter-spacing: 0.4px;
  padding: 1px 5px;
  border-radius: 3px;
  background: ${({ theme }) => theme.accentDim};
  color: ${({ theme }) => theme.accent};
`

const RowList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const ItemRow = styled.div<{ $error: boolean; $delay: number }>`
  display: grid;
  grid-template-columns: 34px 1fr 110px 34px;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ $error, theme }) => ($error ? theme.danger : theme.borderSoft)};
  border-radius: 8px;
  animation: ${rowIn} 0.25s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
  &:focus-within {
    border-color: ${({ $error, theme }) => ($error ? theme.danger : theme.accent)};
    box-shadow: 0 0 0 3px ${({ $error, theme }) => ($error ? theme.dangerDim : theme.accentDim)};
  }
  @media (max-width: 520px) {
    grid-template-columns: 28px 1fr 84px 30px;
  }
`

const RowIndex = styled.span`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 11px;
  font-weight: 600;
  color: ${({ theme }) => theme.textDim};
`

const RowWarn = styled.span`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.danger};
  svg {
    width: 13px;
    height: 13px;
  }
`

const RowInput = styled(Input)`
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 8px 2px;
  font-size: 13px;
  &:focus {
    box-shadow: none;
    border-color: transparent;
  }
`

const UnitsInput = styled(RowInput)`
  font-family: ${({ theme }) => theme.mono};
  font-variant-numeric: tabular-nums;
  text-align: right;
`

const RemoveBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.textDim};
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 0.12s ease,
    background 0.12s ease,
    color 0.12s ease;
  svg {
    width: 14px;
    height: 14px;
  }
  &:hover {
    background: ${({ theme }) => theme.dangerDim};
    color: ${({ theme }) => theme.danger};
  }
  &:focus-visible {
    opacity: 1;
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: -2px;
  }
  ${ItemRow}:hover & {
    opacity: 1;
  }
`

const AddRow = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  background: transparent;
  border: 1px dashed ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.textDim};
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background 0.15s ease;
  svg {
    width: 15px;
    height: 15px;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.accentDim};
    svg {
      transform: rotate(90deg);
    }
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 2px;
  }
`

const Summary = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  padding: 10px 14px;
  background: ${({ theme }) => theme.bgElev2};
  border: 1px solid ${({ theme }) => theme.borderSoft};
  border-radius: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
`

const SummaryItem = styled.span`
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
`

const SummaryNum = styled.span`
  font-family: ${({ theme }) => theme.mono};
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.accent};
  animation: ${popIn} 0.18s ease;
`

const SummarySep = styled.span`
  width: 1px;
  height: 14px;
  background: ${({ theme }) => theme.borderSoft};
`

const ActionsBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

export function InventoryBuilder({
  dbName,
  onBack,
  onDone
}: {
  dbName: string
  onBack: () => void
  onDone: () => void
}) {
  const {
    tableName,
    items,
    submitting,
    setTableName,
    addItem,
    removeItem,
    updateItem,
    createInventory,
    reset
  } = useInventory()

  const productRefs = useRef(new Map<number, HTMLInputElement>())
  const unitsRefs = useRef(new Map<number, HTMLInputElement>())
  const focusNewest = useRef(false)
  const prevCount = useRef(items.length)

  useEffect(() => {
    reset()
  }, [reset])

  useEffect(() => {
    if (focusNewest.current && items.length > prevCount.current) {
      const last = items[items.length - 1]
      productRefs.current.get(last.key)?.focus()
      focusNewest.current = false
    }
    prevCount.current = items.length
  }, [items])

  const evaluation = evaluateInventoryDraft(tableName, items)
  const nameError = evaluation.nameError
  const trimmedName = tableName.trim()
  const nameValid = trimmedName.length > 0 && !nameError

  const totals = useMemo(() => {
    let products = 0
    let units = 0
    for (const item of items) {
      if (item.producto.trim()) products++
      const raw = item.unidades.trim()
      if (/^\d+$/.test(raw)) units += parseInt(raw, 10)
    }
    return { products, units }
  }, [items])

  const issueFor = useCallback(
    (key: number, field: 'producto' | 'unidades'): string | null => {
      const found = evaluation.itemIssues.find((i) => i.key === key && i.field === field)
      return found ? found.message : null
    },
    [evaluation.itemIssues]
  )

  const handleAdd = useCallback(() => {
    focusNewest.current = true
    addItem()
  }, [addItem])

  const handleUnitsEnter = useCallback(
    (index: number) => {
      if (index === items.length - 1) {
        handleAdd()
        return
      }
      const next = items[index + 1]
      productRefs.current.get(next.key)?.focus()
    },
    [items, handleAdd]
  )

  const handleCreate = useCallback(async () => {
    if (!evaluation.canSubmit || submitting) return
    try {
      await createInventory(dbName)
      onDone()
    } catch {}
  }, [evaluation.canSubmit, submitting, createInventory, dbName, onDone])

  let issueMsg: string | null = null
  if (nameError) {
    issueMsg = nameError
  } else if (evaluation.itemIssues.length > 0) {
    issueMsg = 'Hay campos marcados por revisar en la lista.'
  } else if (!evaluation.canSubmit) {
    issueMsg = 'Completa el nombre y al menos un producto.'
  }

  return (
    <BuilderWrap>
      <HeadRow>
        <HeadIcon>
          <Package size={22} strokeWidth={1.6} />
        </HeadIcon>
        <HeadText>
          <TitleRow>
            <BuilderTitle>Crear tabla de inventario</BuilderTitle>
            <Badge $variant="accent">2 columnas fijas</Badge>
          </TitleRow>
          <HeadDesc>
            Escribe el nombre de la tabla y agrega toda tu lista de productos con las
            unidades existentes de cada uno.
          </HeadDesc>
        </HeadText>
      </HeadRow>

      <SchemaStrip aria-label="Estructura fija de la tabla">
        <SchemaCol>
          <Key size={11} />
          id
          <SchemaType>PK</SchemaType>
        </SchemaCol>
        <SchemaSep>·</SchemaSep>
        <SchemaCol>
          producto
          <SchemaType>TEXT</SchemaType>
        </SchemaCol>
        <SchemaSep>·</SchemaSep>
        <SchemaCol>
          unidades
          <SchemaType>INTEGER</SchemaType>
        </SchemaCol>
      </SchemaStrip>

      <NameCard>
        <Field>
          <FieldLabel htmlFor="inv-table-name">
            Nombre de la tabla
            {trimmedName === '' ? (
              <Badge>Obligatorio</Badge>
            ) : nameValid ? (
              <Badge $variant="accent">Valido</Badge>
            ) : (
              <Badge $variant="danger">Invalido</Badge>
            )}
          </FieldLabel>
          <InputWrap>
            <NameInput
              id="inv-table-name"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="ej: inventario_bodega"
              autoComplete="off"
              spellCheck={false}
              maxLength={120}
              autoFocus
              $error={!!nameError}
              aria-invalid={!!nameError}
              aria-describedby={nameError ? 'inv-name-error' : 'inv-name-hint'}
            />
            <ValidIcon $show={nameValid}>
              <Check size={16} strokeWidth={3} />
            </ValidIcon>
          </InputWrap>
          {nameError ? (
            <FieldError id="inv-name-error">{nameError}</FieldError>
          ) : (
            <FieldHint id="inv-name-hint">
              Usa letras, numeros y guion bajo. Empieza con una letra o guion bajo.
            </FieldHint>
          )}
        </Field>
      </NameCard>

      <ListCard>
        <ListHead>
          <ListTitle>Productos del inventario</ListTitle>
          <ListCount>
            {items.length} {items.length === 1 ? 'fila' : 'filas'}
          </ListCount>
        </ListHead>
        <ColHeader aria-hidden="true">
          <span />
          <ColHeadCell>
            producto
            <TypeTag>TEXT</TypeTag>
          </ColHeadCell>
          <ColHeadCell $align="right">
            unidades
            <TypeTag>INTEGER</TypeTag>
          </ColHeadCell>
          <span />
        </ColHeader>
        <RowList>
          {items.map((item, i) => {
            const prodErr = issueFor(item.key, 'producto')
            const unitErr = issueFor(item.key, 'unidades')
            const rowError = !!(prodErr || unitErr)
            return (
              <ItemRow key={item.key} $error={rowError} $delay={Math.min(i, 12) * 18}>
                <RowIndex>
                  {rowError && (
                    <RowWarn title={prodErr || unitErr || undefined}>
                      <AlertTriangle size={13} />
                    </RowWarn>
                  )}
                  {i + 1}.
                </RowIndex>
                <RowInput
                  ref={(el: HTMLInputElement | null) => {
                    if (el) productRefs.current.set(item.key, el)
                    else productRefs.current.delete(item.key)
                  }}
                  value={item.producto}
                  onChange={(e) => updateItem(item.key, { producto: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      unitsRefs.current.get(item.key)?.focus()
                    }
                  }}
                  placeholder={'producto_' + (i + 1)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={!!prodErr}
                  title={prodErr || undefined}
                />
                <UnitsInput
                  ref={(el: HTMLInputElement | null) => {
                    if (el) unitsRefs.current.set(item.key, el)
                    else unitsRefs.current.delete(item.key)
                  }}
                  value={item.unidades}
                  onChange={(e) =>
                    updateItem(item.key, {
                      unidades: e.target.value.replace(/[^0-9]/g, '').slice(0, 10)
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleUnitsEnter(i)
                    }
                  }}
                  placeholder="0"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-invalid={!!unitErr}
                  title={unitErr || undefined}
                />
                <RemoveBtn
                  onClick={() => removeItem(item.key)}
                  aria-label={'Quitar producto ' + (i + 1)}
                  title="Quitar fila"
                >
                  <Trash2 size={14} />
                </RemoveBtn>
              </ItemRow>
            )
          })}
        </RowList>
        <AddRow onClick={handleAdd}>
          <Plus size={15} />
          Agregar producto
          <Kbd>Enter</Kbd>
        </AddRow>
        <Summary>
          <SummaryItem>
            <SummaryNum key={'p-' + totals.products}>{totals.products}</SummaryNum>
            {totals.products === 1 ? 'producto' : 'productos'}
          </SummaryItem>
          <SummarySep />
          <SummaryItem>
            <SummaryNum key={'u-' + totals.units}>{totals.units}</SummaryNum>
            {totals.units === 1 ? 'unidad' : 'unidades'} en total
          </SummaryItem>
        </Summary>
      </ListCard>

      <ActionsBar>
        <Button $variant="ghost" onClick={onBack} disabled={submitting}>
          <ArrowLeft size={14} />
          Tipo de tabla
        </Button>
        <ActionsRight>
          {issueMsg && (
            <IssueMsg>
              <AlertTriangle size={14} />
              {issueMsg}
            </IssueMsg>
          )}
          <Button
            $variant="primary"
            onClick={handleCreate}
            disabled={!evaluation.canSubmit || submitting}
          >
            {submitting ? <Spinner size={15} /> : <Check size={15} />}
            {submitting ? 'Creando...' : 'Crear inventario'}
          </Button>
        </ActionsRight>
      </ActionsBar>
    </BuilderWrap>
  )
}
