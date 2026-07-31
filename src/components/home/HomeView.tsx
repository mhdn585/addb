import { useEffect, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Database, HardDrive, Plus, Trash2, RefreshCw, Clock, FolderOpen, AlertTriangle } from 'lucide-react'
import { Button } from '@/styles/components/Button'
import { Input } from '@/styles/components/Input'
import { ModalDialog } from '@/components/common/Modal'
import { useDb } from '@/hooks/useDb'
import { useModal } from '@/hooks/useModal'
import { useUiStore } from '@/stores/uiStore'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'
import { api } from '@/services/api'
import { fmtBytes, fmtDate } from '@/utils/format'

const cardIn = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`

const ViewSection = styled.section`
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  padding: 36px 40px 60px;
  overscroll-behavior: contain;
`

const ViewInner = styled.div`
  max-width: 1040px;
  margin: 0 auto;
  width: 100%;
`

const ViewHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 28px;
`

const TitleBlock = styled.div`
  min-width: 0;
`

const H1 = styled.h1`
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.4px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.text};

  svg { color: ${({ theme }) => theme.accent}; flex-shrink: 0; }
`

const CountPill = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.accentDim};
  border-radius: 20px;
  padding: 2px 11px;
`

const HeaderMeta = styled.p`
  margin: 6px 0 0;
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 560px;
  display: flex;
  align-items: center;
  gap: 6px;

  svg { width: 14px; height: 14px; opacity: 0.5; }
`

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  align-items: center;
`

const GhostIconBtn = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: transparent;
  color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.textDim)};
  border: 1px solid ${({ $danger, theme }) => ($danger ? 'rgba(217,48,37,0.3)' : theme.border)};
  border-radius: 6px;
  padding: 7px 13px;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.15s ease;

  svg { width: 15px; height: 15px; flex-shrink: 0; }

  &:hover {
    background: ${({ $danger, theme }) => ($danger ? theme.dangerDim : theme.bgHover)};
    border-color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.accent)};
    color: ${({ $danger, theme }) => ($danger ? theme.dangerHover : theme.text)};
  }

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.accent}; outline-offset: 1px; }
`

const StatsStrip = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 28px;
  padding: 14px 20px;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  animation: ${cardIn} 0.3s ease backwards;
`

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 24px;
  &:first-child { padding-left: 0; }
`

const StatLabel = styled.span`
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: ${({ theme }) => theme.textDim};
  display: flex;
  align-items: center;
  gap: 5px;

  svg { width: 13px; height: 13px; }
`

const StatValue = styled.span`
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const StatDivider = styled.span`
  width: 1px;
  height: 32px;
  background: ${({ theme }) => theme.borderSoft};
  flex-shrink: 0;
`

const DbGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 16px;
`

const DbCard = styled.article<{ $delay: number }>`
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: ${({ theme }) => theme.bgElev};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  animation: ${cardIn} 0.35s ease backwards;
  animation-delay: ${({ $delay }) => $delay}ms;
  box-shadow: ${({ theme }) =>
    theme.bg === '#ffffff' ? '0 1px 3px rgba(0,0,0,0.05)' : '0 1px 3px rgba(0,0,0,0.15)'};

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    transform: translateY(-3px);
    box-shadow: ${({ theme }) =>
      theme.bg === '#ffffff'
        ? '0 8px 24px rgba(0,0,0,0.1), 0 2px 6px rgba(0,0,0,0.06)'
        : '0 8px 24px rgba(0,0,0,0.3), 0 2px 6px rgba(0,0,0,0.1)'};
  }

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.accent}; outline-offset: 2px; }
`

const CardTop = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
`

const DbIcon = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.accentDim};
  color: ${({ theme }) => theme.accent};
  flex-shrink: 0;
  transition: all 0.2s ease;

  svg { width: 20px; height: 20px; }

  ${DbCard}:hover & {
    transform: scale(1.06);
  }
`

const CardName = styled.h3`
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
`

const SizeBadge = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.textDim};
  background: ${({ theme }) => theme.bgHover};
  border-radius: 4px;
  padding: 2px 8px;
  flex-shrink: 0;
  font-weight: 500;
`

const CardFoot = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 4px;
  border-top: 1px solid ${({ theme }) => theme.borderSoft};
`

const CardDate = styled.span`
  font-size: 11.5px;
  color: ${({ theme }) => theme.textDim};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 5px;

  svg { width: 13px; height: 13px; opacity: 0.6; }
`

const CardBtns = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
`

const IconBtn = styled.button`
  background: transparent;
  border: 1px solid transparent;
  color: ${({ theme }) => theme.textDim};
  width: 30px;
  height: 30px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  svg { width: 15px; height: 15px; }

  &:hover {
    color: ${({ theme }) => theme.danger};
    background: ${({ theme }) => theme.dangerDim};
    border-color: rgba(217, 48, 37, 0.25);
  }

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.accent}; }
`

const shimmer = keyframes`
  0% { background-position: 120% 0; }
  100% { background-position: -120% 0; }
`

const SkeletonCard = styled.div<{ $delay: number }>`
  height: 148px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.borderSoft};
  background: linear-gradient(100deg,
    ${({ theme }) => theme.bgElev} 40%,
    ${({ theme }) => theme.bgElev2} 50%,
    ${({ theme }) => theme.bgElev} 60%);
  background-size: 220% 100%;
  animation: ${shimmer} 1.4s ease infinite;
  animation-delay: ${({ $delay }) => $delay}ms;
`

const EmptyWrap = styled.div`
  margin: 40px auto 0;
  max-width: 480px;
  text-align: center;
  padding: 60px 40px 56px;
  border: 1px dashed ${({ theme }) => theme.border};
  border-radius: 14px;
  animation: ${cardIn} 0.4s ease backwards;
`

const EmptyIcon = styled.div`
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.accentDim};
  color: ${({ theme }) => theme.accent};

  svg { width: 32px; height: 32px; }
`

const EmptyTitle = styled.h2`
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`

const EmptyText = styled.p`
  margin: 0 0 22px;
  color: ${({ theme }) => theme.textDim};
  font-size: 13px;
  line-height: 1.65;
`

const FormBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const FieldLabel = styled.label`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.textDim};
`

const FieldHint = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.textDim};
`

const FieldError = styled.p`
  margin: 0;
  font-size: 12px;
  color: ${({ theme }) => theme.danger};
`

const FormActions = styled.div`
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`

const ResetBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

const ResetWarn = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  border: 1px solid rgba(217, 48, 37, 0.3);
  background: ${({ theme }) => theme.dangerDim};
  border-radius: 8px;

  svg { color: ${({ theme }) => theme.danger}; flex-shrink: 0; margin-top: 1px; width: 20px; height: 20px; }
  p { margin: 0; font-size: 12.5px; line-height: 1.6; color: ${({ theme }) => theme.text}; }
  b { color: ${({ theme }) => theme.dangerHover}; }
`

const ResetConfirmLabel = styled.label`
  font-size: 12px;
  color: ${({ theme }) => theme.textDim};
  line-height: 1.5;
  b { color: ${({ theme }) => theme.text}; }
`

const RESET_WORD = 'RESET'

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diffMin = Math.floor((Date.now() - then) / 60000)
  if (diffMin < 1) return 'hace un momento'
  if (diffMin < 60) return 'hace ' + diffMin + ' min'
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return 'hace ' + diffH + (diffH === 1 ? ' hora' : ' horas')
  const diffD = Math.floor(diffH / 24)
  if (diffD === 1) return 'ayer'
  if (diffD < 30) return 'hace ' + diffD + ' dias'
  const diffM = Math.floor(diffD / 30)
  if (diffM < 12) return 'hace ' + diffM + (diffM === 1 ? ' mes' : ' meses')
  return fmtDate(iso)
}

export function HomeView() {
  const { databases, loading, fetchDatabases, createDatabase, deleteDatabase, resetAll } = useDb()
  const { confirm } = useModal()
  const setView = useUiStore((s) => s.setView)
  const setCurrentDb = useDbStore((s) => s.setCurrentDb)

  const [dbDir, setDbDir] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [newDbName, setNewDbName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetWord, setResetWord] = useState('')
  const [resetting, setResetting] = useState(false)

  useEffect(() => {
    fetchDatabases()
  }, [fetchDatabases])

  useEffect(() => {
    let mounted = true
    api.db
      .dir()
      .then((dir) => {
        if (mounted) setDbDir(dir)
      })
      .catch(() => undefined)
    return () => { mounted = false }
  }, [])

  const totalSize = databases.reduce((acc, db) => acc + db.size, 0)
  const lastActivity = databases.length > 0 ? databases[0].mtime : null
  const resetConfirmed = resetWord.trim().toUpperCase() === RESET_WORD

  const handleOpen = (name: string) => {
    useTableStore.getState().reset()
    setCurrentDb(name)
    setView('database')
  }

  const openCreate = () => {
    setNewDbName('')
    setNameError(null)
    setCreateOpen(true)
  }

  const closeCreate = () => setCreateOpen(false)

  const handleCreate = async () => {
    const name = newDbName.trim()
    if (!name) {
      setNameError('Escribe un nombre para la base de datos.')
      return
    }
    setCreating(true)
    try {
      await createDatabase(name)
      setCreateOpen(false)
      setNewDbName('')
      setNameError(null)
    } catch {
      setNameError('No se pudo crear. Revisa el nombre e intenta de nuevo.')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = (name: string) => {
    confirm(
      'Eliminar base de datos',
      'Seguro que deseas eliminar <b>' + name + '</b>? Esta accion no se puede deshacer.',
      async () => {
        useUiStore.getState().closeModal()
        await deleteDatabase(name)
      }
    )
  }

  const openReset = () => {
    setResetWord('')
    setResetOpen(true)
  }

  const closeReset = () => setResetOpen(false)

  const handleReset = async () => {
    if (!resetConfirmed) return
    setResetting(true)
    try {
      await resetAll()
      setResetOpen(false)
      setResetWord('')
    } catch {
      setResetWord('')
    } finally {
      setResetting(false)
    }
  }

  return (
    <ViewSection>
      <ViewInner>
        <ViewHeader>
          <TitleBlock>
            <H1>
              <Database size={24} strokeWidth={1.4} />
              Bases de datos
              <CountPill>{databases.length}</CountPill>
            </H1>
            {dbDir && (
              <HeaderMeta title={dbDir}>
                <FolderOpen />
                {dbDir}
              </HeaderMeta>
            )}
          </TitleBlock>
          <HeaderActions>
            <GhostIconBtn onClick={() => fetchDatabases()} title="Actualizar listado">
              <RefreshCw />
              Actualizar
            </GhostIconBtn>
            <GhostIconBtn $danger onClick={openReset} title="Restablecer el programa">
              Eliminar todo
            </GhostIconBtn>
            <Button $variant="primary" onClick={openCreate}>
              <Plus size={16} />
              Nueva base de datos
            </Button>
          </HeaderActions>
        </ViewHeader>

        {databases.length > 0 && (
          <StatsStrip>
            <Stat>
              <StatLabel><Database size={13} /> Bases</StatLabel>
              <StatValue>{databases.length}</StatValue>
            </Stat>
            <StatDivider />
            <Stat>
              <StatLabel><HardDrive size={13} /> Almacenamiento</StatLabel>
              <StatValue>{fmtBytes(totalSize)}</StatValue>
            </Stat>
            <StatDivider />
            <Stat>
              <StatLabel><Clock size={13} /> Ultima actividad</StatLabel>
              <StatValue>{lastActivity ? relativeTime(lastActivity) : '—'}</StatValue>
            </Stat>
          </StatsStrip>
        )}

        {loading && databases.length === 0 && (
          <DbGrid>
            {[0, 1, 2].map((i) => (
              <SkeletonCard key={i} $delay={i * 90} />
            ))}
          </DbGrid>
        )}

        {!loading && databases.length === 0 && (
          <EmptyWrap>
            <EmptyIcon>
              <Database size={32} strokeWidth={1.3} />
            </EmptyIcon>
            <EmptyTitle>No hay bases de datos</EmptyTitle>
            <EmptyText>
              Crea tu primera base de datos para empezar a organizar la informacion de tu negocio.
              Todo se guarda localmente en tu equipo.
            </EmptyText>
            <Button $variant="primary" onClick={openCreate}>
              <Plus size={16} />
              Crear primera base de datos
            </Button>
          </EmptyWrap>
        )}

        {!loading && databases.length > 0 && (
          <DbGrid>
            {databases.map((db, i) => (
              <DbCard
                key={db.name}
                $delay={Math.min(i, 8) * 45}
                tabIndex={0}
                onClick={() => handleOpen(db.name)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleOpen(db.name)
                }}
              >
                <CardTop>
                  <DbIcon>
                    <Database size={20} strokeWidth={1.4} />
                  </DbIcon>
                  <CardName title={db.displayName}>{db.displayName}</CardName>
                  <SizeBadge>{fmtBytes(db.size)}</SizeBadge>
                </CardTop>
                <CardFoot>
                  <CardDate title={fmtDate(db.mtime)}>
                    <Clock />
                    {relativeTime(db.mtime)}
                  </CardDate>
                  <CardBtns>
                    <Button $variant="primary" $size="sm" onClick={(e) => { e.stopPropagation(); handleOpen(db.name) }}>
                      Abrir
                    </Button>
                    <IconBtn
                      title="Eliminar base de datos"
                      onClick={(e) => { e.stopPropagation(); handleDelete(db.name) }}
                    >
                      <Trash2 />
                    </IconBtn>
                  </CardBtns>
                </CardFoot>
              </DbCard>
            ))}
          </DbGrid>
        )}
      </ViewInner>

      <ModalDialog open={createOpen} title="Nueva base de datos" onClose={closeCreate}>
        <FormBody>
          <FieldLabel htmlFor="new-db-name">Nombre del archivo</FieldLabel>
          <Input
            id="new-db-name"
            value={newDbName}
            onChange={(e) => {
              setNewDbName(e.target.value)
              setNameError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate()
            }}
            placeholder="mi_negocio"
            autoComplete="off"
            spellCheck="false"
            maxLength={120}
            autoFocus
          />
          <FieldHint>
            Se creara un archivo .sqlite en la carpeta de datos de la aplicacion.
            Puedes usar letras, numeros, espacios, guiones y puntos.
          </FieldHint>
          {nameError && <FieldError>{nameError}</FieldError>}
          <FormActions>
            <Button $variant="ghost" onClick={closeCreate}>Cancelar</Button>
            <Button $variant="primary" onClick={handleCreate} disabled={creating || !newDbName.trim()}>
              {creating ? 'Creando...' : 'Crear'}
            </Button>
          </FormActions>
        </FormBody>
      </ModalDialog>

      <ModalDialog open={resetOpen} title="Restablecer programa" onClose={closeReset}>
        <ResetBody>
          <ResetWarn>
            <AlertTriangle />
            <p>
              Esta accion eliminara <b>todas</b> las bases de datos del programa y dejara la
              aplicacion completamente de cero. Los datos no se pueden recuperar.
            </p>
          </ResetWarn>
          <ResetConfirmLabel htmlFor="reset-confirm">
            Escribe <b>{RESET_WORD}</b> para confirmar:
          </ResetConfirmLabel>
          <Input
            id="reset-confirm"
            value={resetWord}
            onChange={(e) => setResetWord(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && resetConfirmed) handleReset()
            }}
            placeholder={RESET_WORD}
            autoComplete="off"
            spellCheck="false"
            autoFocus
          />
          <FormActions>
            <Button $variant="ghost" onClick={closeReset}>Cancelar</Button>
            <Button $variant="danger" onClick={handleReset} disabled={!resetConfirmed || resetting}>
              {resetting ? 'Eliminando...' : 'Eliminar todo'}
            </Button>
          </FormActions>
        </ResetBody>
      </ModalDialog>
    </ViewSection>
  )
}
