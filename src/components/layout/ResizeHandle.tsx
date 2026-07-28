import styled from 'styled-components'

const Handle = styled.div`
  position: relative;
  z-index: 2;
  width: 5px;
  flex-shrink: 0;
  cursor: col-resize;
  background: transparent;
  transition: background 0.15s;

  &:hover {
    background: ${({ theme }) => theme.accentDim};
  }
`

export function ResizeHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return <Handle onMouseDown={onMouseDown} title="Arrastrar para redimensionar el panel" />
}
