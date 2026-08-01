import { useCallback, useEffect, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Table2, Package, ArrowRight, Check } from 'lucide-react'
import { BuilderWrap, Kbd } from './BuilderStyles'

export type TableKind = 'registro' | 'inventario'

interface TypeOption {
  kind: TableKind
  title: string
  desc: string
  features: string[]
  tone: 'accent' | 'ok'
}

const TYPE_OPTIONS: TypeOption[] = [
  {
    kind: 'registro',
    title: 'Registro',
    desc: 'Tabla clasica con las columnas que tu definas. Un asistente te guia por nombre, cantidad de columnas y tipos de dato.',
    features: ['Columnas a tu medida', 'Tipo de dato por campo', 'Asistente paso a paso'],
    tone: 'accent'
  },
  {
    kind: 'inventario',
    title: 'Inventario',
    desc: 'Tabla fija con columna de producto y columna de unidades. Agrega todo tu inventario en una sola pantalla.',
    features: ['Producto y unidades', 'Carga toda tu lista de una vez', 'Lista para usar de inmediato'],
    tone: 'ok'
  }
]

const KIND_ICONS: Record<TableKind, typeof Table2> = {
  registro: Table2,
  inventario: Package
}

const SAMPLE_CHIPS = ['id', 'nombre', 'precio', 'activo']

const SAMPLE_INVENTORY = [
  { producto: 'Tornillo 8 mm', unidades: '120' },
  { producto: 'Cinta aislante', unidades: '36' },
  { producto: 'Taladro percutor', unidades: '4' }
]

const cardIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
`

const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-5px); }
  to { opacity: 1; transform: none; }
`

const SelectCenter = styled.div`
  width: 100%;
  margin: auto 0;
`

const SelectHeader = styled.header`
  margin-bottom: 22px;
`

const Overline = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  &::before {
    content: '';
    width: 18px;
    height: 2px;
    border-radius: 1px;
    background: ${({ theme }) => theme.accent};
  }
`

const SelectTitle = styled.h2`
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: ${({ theme }) => theme.text};
`

const SelectDesc = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: ${({ theme }) => theme.textDim};
`

const TypeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`

const TypeCard = styled.button<{ $selected: boolean; $delay: number }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 20px;
  text-align: left;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ $selected, theme }) => ($selected ? theme.accent : theme.border)};
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease,
    background 0.18s ease;
  animation: ${cardIn} 0.32s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
  box-shadow: ${({ $selected, theme }) =>
    $selected
      ? `0 0 0 3px ${theme.accentDim}, 0 6px 18px rgba(0, 0, 0, 0.08)`
      : '0 1px 3px rgba(0, 0, 0, 0.05)'};
  &:hover {
    border-color: ${({ theme }) => theme.accent};
    transform: translateY(-3px);
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentDim}, 0 10px 24px rgba(0, 0, 0, 0.1);
  }
  &:active {
    transform: translateY(-1px) scale(0.995);
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 2px;
  }
`

const SelectBadge = styled.span<{ $show: boolean }>`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.accent};
  color: #ffffff;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transform: scale(${({ $show }) => ($show ? 1 : 0.4)});
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
  svg {
    width: 13px;
    height: 13px;
  }
`

const CardIcon = styled.div<{ $tone: 'accent' | 'ok' }>`
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  flex-shrink: 0;
  background: ${({ $tone, theme }) => ($tone === 'accent' ? theme.accentDim : theme.okDim)};
  color: ${({ $tone, theme }) => ($tone === 'accent' ? theme.accent : theme.ok)};
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  svg {
    width: 20px;
    height: 20px;
  }
  ${TypeCard}:hover & {
    transform: scale(1.1) rotate(-4deg);
  }
`

const CardTitle = styled.h3`
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const CardDesc = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: ${({ theme }) => theme.textDim};
`

const FeatureList = styled.ul`
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
`

const FeatureItem = styled.li`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
  svg {
    width: 12px;
    height: 12px;
    color: ${({ theme }) => theme.ok};
    flex-shrink: 0;
  }
`

const ChipRow = styled.div`
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`

const Chip = styled.span<{ $delay: number }>`
  font-family: ${({ theme }) => theme.mono};
  font-size: 10.5px;
  padding: 3px 8px;
  border-radius: 4px;
  background: ${({ theme }) => theme.bgHover};
  border: 1px solid ${({ theme }) => theme.borderSoft};
  color: ${({ theme }) => theme.textDim};
  animation: ${rowIn} 0.3s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
`

const MiniTable = styled.div`
  margin-top: 14px;
  width: 100%;
  border: 1px solid ${({ theme }) => theme.borderSoft};
  border-radius: 6px;
  overflow: hidden;
  background: ${({ theme }) => theme.bg};
`

const MiniRow = styled.div<{ $head?: boolean; $delay?: number }>`
  display: grid;
  grid-template-columns: 1fr 58px;
  align-items: center;
  padding: 4px 10px;
  font-family: ${({ theme }) => theme.mono};
  font-size: 10.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ $head, theme }) => ($head ? theme.textDim : theme.text)};
  background: ${({ $head, theme }) => ($head ? theme.bgElev2 : 'transparent')};
  border-bottom: 1px solid ${({ theme }) => theme.borderSoft};
  animation: ${rowIn} 0.3s ease backwards;
  animation-delay: ${({ $delay }) => $delay ?? 0}ms;
  &:last-child {
    border-bottom: none;
  }
  ${({ $head }) =>
    $head &&
    `
    text-transform: uppercase;
    letter-spacing: 0.4px;
    font-size: 9px;
    font-weight: 600;
    `}
`

const MiniNum = styled.span`
  text-align: right;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
`

const CardFoot = styled.div`
  margin-top: 16px;
  padding-top: 12px;
  width: 100%;
  border-top: 1px solid ${({ theme }) => theme.borderSoft};
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const GoHint = styled.span<{ $selected: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: ${({ $selected, theme }) => ($selected ? theme.accent : theme.textDim)};
  svg {
    width: 13px;
    height: 13px;
    transition: transform 0.15s ease;
  }
  ${TypeCard}:hover & svg {
    transform: translateX(3px);
  }
`

const TypeHint = styled.p`
  margin: 18px 0 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
`

export function StepTypeSelect({ onSelect }: { onSelect: (kind: TableKind) => void }) {
  const [selected, setSelected] = useState<TableKind>('registro')

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setSelected('registro')
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelected('inventario')
      } else if (e.key === 'Enter') {
        if (target.closest('button')) return
        e.preventDefault()
        onSelect(selected)
      } else if (e.key === '1') {
        onSelect('registro')
      } else if (e.key === '2') {
        onSelect('inventario')
      }
    },
    [selected, onSelect]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [handleKey])

  return (
    <BuilderWrap>
      <SelectCenter>
        <SelectHeader>
          <Overline>Nueva tabla</Overline>
          <SelectTitle>Que tipo de tabla quieres crear?</SelectTitle>
          <SelectDesc>
            Elige como se va a estructurar la informacion. Puedes cambiar de opcion con las
            flechas del teclado o haciendo clic.
          </SelectDesc>
        </SelectHeader>
        <TypeGrid role="radiogroup" aria-label="Tipo de tabla">
          {TYPE_OPTIONS.map((opt, i) => {
            const KindIcon = KIND_ICONS[opt.kind]
            const isSelected = selected === opt.kind
            return (
              <TypeCard
                key={opt.kind}
                $selected={isSelected}
                $delay={i * 70}
                role="radio"
                aria-checked={isSelected}
                onMouseEnter={() => setSelected(opt.kind)}
                onClick={() => onSelect(opt.kind)}
              >
                <SelectBadge $show={isSelected} aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </SelectBadge>
                <CardIcon $tone={opt.tone}>
                  <KindIcon size={20} strokeWidth={1.6} />
                </CardIcon>
                <CardTitle>{opt.title}</CardTitle>
                <CardDesc>{opt.desc}</CardDesc>
                <FeatureList>
                  {opt.features.map((f) => (
                    <FeatureItem key={f}>
                      <Check size={12} strokeWidth={3} />
                      {f}
                    </FeatureItem>
                  ))}
                </FeatureList>
                {opt.kind === 'registro' && (
                  <ChipRow aria-hidden="true">
                    {SAMPLE_CHIPS.map((chip, ci) => (
                      <Chip key={chip} $delay={160 + ci * 45}>
                        {chip}
                      </Chip>
                    ))}
                    <Chip $delay={160 + SAMPLE_CHIPS.length * 45}>+ n</Chip>
                  </ChipRow>
                )}
                {opt.kind === 'inventario' && (
                  <MiniTable aria-hidden="true">
                    <MiniRow $head $delay={140}>
                      <span>producto</span>
                      <MiniNum>unidades</MiniNum>
                    </MiniRow>
                    {SAMPLE_INVENTORY.map((row, ri) => (
                      <MiniRow key={row.producto} $delay={200 + ri * 60}>
                        <span>{row.producto}</span>
                        <MiniNum>{row.unidades}</MiniNum>
                      </MiniRow>
                    ))}
                  </MiniTable>
                )}
                <CardFoot>
                  <Kbd>{i + 1}</Kbd>
                  <GoHint $selected={isSelected}>
                    Elegir
                    <ArrowRight size={13} />
                  </GoHint>
                </CardFoot>
              </TypeCard>
            )
          })}
        </TypeGrid>
        <TypeHint>
          Usa <Kbd>1</Kbd> <Kbd>2</Kbd> o las flechas para elegir y <Kbd>Enter</Kbd> para
          continuar
        </TypeHint>
      </SelectCenter>
    </BuilderWrap>
  )
}
