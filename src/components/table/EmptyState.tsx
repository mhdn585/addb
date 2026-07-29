import styled from 'styled-components'
import { Table2, Plus } from 'lucide-react'
import { Button } from '@/styles/components/Button'

const Wrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 40px 20px;
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
  max-width: 380px;
`

const IconWrap = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.accentDim};
  color: ${({ theme }) => theme.accent};
`

const Title = styled.h2`
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const Text = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: ${({ theme }) => theme.textDim};
`

export function EmptyState({ onNewTable }: { onNewTable: () => void }) {
  return (
    <Wrap>
      <Content>
        <IconWrap>
          <Table2 size={28} strokeWidth={1.3} />
        </IconWrap>
        <Title>Aun no hay tablas</Title>
        <Text>
          Crea tu primera tabla para empezar a organizar los datos de tu negocio. El asistente te guiara paso a paso.
        </Text>
        <Button $variant="primary" onClick={onNewTable}>
          <Plus size={15} />
          Crear primera tabla
        </Button>
      </Content>
    </Wrap>
  )
}
