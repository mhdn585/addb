import styled from 'styled-components'
import { Button } from '@/styles/components/Button'

const Container = styled.div`
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding: 40px 24px;
  max-width: 420px;
`

const Icon = styled.svg`
  color: ${({ theme }) => theme.border};
  margin-bottom: 6px;
`

const Title = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
`

const Text = styled.p`
  margin: 0 0 8px;
  color: ${({ theme }) => theme.textDim};
  font-size: 12px;
  line-height: 1.6;
`

export function EmptyState({ onCreateFirstTable }: { onCreateFirstTable: () => void }) {
  return (
    <Container>
      <Icon width="72" height="72" viewBox="0 0 72 72" fill="none">
        <rect x="10" y="14" width="52" height="44" rx="4" stroke="currentColor" strokeWidth="2.5" />
        <path d="M10 28h52" stroke="currentColor" strokeWidth="2.5" />
        <path d="M28 28v30" stroke="currentColor" strokeWidth="2.5" />
        <path d="M46 28v30" stroke="currentColor" strokeWidth="2.5" />
        <path d="M10 43h52" stroke="currentColor" strokeWidth="2.5" opacity="0.45" />
        <circle cx="19" cy="21" r="2" fill="currentColor" opacity="0.7" />
        <circle cx="37" cy="21" r="2" fill="currentColor" opacity="0.7" />
        <circle cx="55" cy="21" r="2" fill="currentColor" opacity="0.7" />
      </Icon>
      <Title>Sin tablas todavia</Title>
      <Text>Esta base de datos esta vacia. Crea tu primera tabla para empezar a cargar datos.</Text>
      <Button $variant="primary" onClick={onCreateFirstTable}>Crear primera tabla</Button>
    </Container>
  )
}
