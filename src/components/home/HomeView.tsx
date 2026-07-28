import { useEffect, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Button } from '@/styles/components/Button'
import { Input } from '@/styles/components/Input'
import { ModalDialog } from '@/components/common/Modal'
import { useDb } from '@/hooks/useDb'
import { useModal } from '@/hooks/useModal'
import { useUiStore } from '@/stores/uiStore'
import { useDbStore } from '@/stores/dbStore'
import { api } from '@/services/api'
import { fmtBytes, fmtDate } from '@/utils/format'

const cardIn = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`
const shimmer = keyframes`0% { background-position: 120% 0; } 100% { background-position: -120% 0; }`

const ViewSection = styled.section`
flex: 1;
overflow: auto;
min-height: 0;
padding: 30px 34px 52px;
overscroll-behavior: contain;
background:
radial-gradient(920px 340px at 50% -140px, rgba(78, 161, 243, 0.07), transparent 70%),
linear-gradient(rgba(255, 255, 255, 0.014) 1px, transparent 1px),
linear-gradient(90deg, rgba(255, 255, 255, 0.014) 1px, transparent 1px);
background-size: auto, 30px 30px, 30px 30px;
`
const HomeInner = styled.div`max-width: 980px; margin: 0 auto; width: 100%;`

const HomeHeader = styled.div`display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; flex-wrap: wrap;`
const TitleBlock = styled.div`min-width: 0;`
const H1 = styled.h1`
margin: 0;
font-size: 22px;
font-weight: 700;
letter-spacing: -0.4px;
display: flex;
align-items: center;
gap: 10px;
svg { color: ${({ theme }) => theme.accent}; flex-shrink: 0; }
`
const CountPill = styled.span`
font-family: ${({ theme }) => theme.mono};
font-size: 11px;
font-weight: 600;
color: ${({ theme }) => theme.accent};
background: ${({ theme }) => theme.accentDim};
border: 1px solid rgba(78, 161, 243, 0.3);
border-radius: 10px;
padding: 2px 9px;
`
const HeaderMeta = styled.p`
margin: 7px 0 0;
font-family: ${({ theme }) => theme.mono};
font-size: 11px;
color: ${({ theme }) => theme.textDim};
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
max-width: 560px;
`
const HeaderActions = styled.div`display: flex; gap: 8px; flex-shrink: 0;`
const GhostIconBtn = styled.button<{ $danger?: boolean }>`
display: inline-flex;
align-items: center;
gap: 7px;
background: transparent;
color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.textDim)};
border: 1px solid ${({ $danger, theme }) => ($danger ? 'rgba(241, 76, 76, 0.35)' : theme.border)};
border-radius: 4px;
padding: 6px 12px;
cursor: pointer;
font-weight: 500;
white-space: nowrap;
transition: background 0.15s, border-color 0.15s, color 0.15s;
&:hover {
background: ${({ $danger, theme }) => ($danger ? theme.dangerDim : theme.bgHover)};
border-color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.accent)};
color: ${({ $danger, theme }) => ($danger ? theme.dangerHover : theme.text)};
}
&:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; outline-offset: 1px; }
`

const StatsStrip = styled.div`
display: flex;
align-items: center;
margin: 22px 0 26px;
padding: 11px 18px;
background: ${({ theme }) => theme.bgElev};
border: 1px solid ${({ theme }) => theme.border};
border-radius: 6px;
animation: ${cardIn} 0.3s ease backwards;
`
const Stat = styled.div`
display: flex;
flex-direction: column;
gap: 3px;
padding: 0 22px;
&:first-child { padding-left: 0; }
`
const StatLabel = styled.span`font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.9px; color: ${({ theme }) => theme.textDim};`
const StatValue = styled.span`font-family: ${({ theme }) => theme.mono}; font-size: 13px; font-weight: 600; color: ${({ theme }) => theme.text};`
const StatDivider = styled.span`width: 1px; height: 26px; background: ${({ theme }) => theme.borderSoft}; flex-shrink: 0;`

const DbGrid = styled.div`display: grid; grid-template-columns: repeat(auto-fill, minmax(264px, 1fr)); gap: 14px;`
const DbCard = styled.article<{ $delay: number }>`
position: relative;
display: flex;
flex-direction: column;
gap: 11px;
background: ${({ theme }) => theme.bgElev};
border: 1px solid ${({ theme }) => theme.border};
border-radius: 8px;
padding: 16px;
cursor: pointer;
overflow: hidden;
transition: border-color 0.18s, transform 0.18s, box-shadow 0.18s, background 0.18s;
animation: ${cardIn} 0.34s ease backwards;
animation-delay: ${({ $delay }) => $delay}ms;
&::before {
content: '';
position: absolute;
top: 0;
left: 0;
right: 0;
height: 2px;
background: linear-gradient(90deg, transparent, ${({ theme }) => theme.accent}, transparent);
opacity: 0;
transition: opacity 0.2s;
}
&:hover {
border-color: rgba(78, 161, 243, 0.5);
background: ${({ theme }) => theme.bgElev2};
transform: translateY(-3px);
box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4), 0 0 0 3px ${({ theme }) => theme.accentDim};
&::before { opacity: 1; }
}
&:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; outline-offset: 2px; }
`
const CardTop = styled.div`display: flex; align-items: center; gap: 12px; min-width: 0;`
const DbIcon = styled.div`
width: 38px;
height: 38px;
border-radius: 8px;
display: flex;
align-items: center;
justify-content: center;
background: ${({ theme }) => theme.accentDim};
color: ${({ theme }) => theme.accent};
flex-shrink: 0;
transition: box-shadow 0.2s, transform 0.2s;
${DbCard}:hover & { box-shadow: 0 0 14px ${({ theme }) => theme.accentGlowSoft}; transform: scale(1.06); }
`
const CardName = styled.h3`margin: 0; font-family: ${({ theme }) => theme.mono}; font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; min-width: 0;`
const SizeBadge = styled.span`font-family: ${({ theme }) => theme.mono}; font-size: 10px; color: ${({ theme }) => theme.textDim}; background: ${({ theme }) => theme.bg}; border: 1px solid ${({ theme }) => theme.borderSoft}; border-radius: 3px; padding: 2px 7px; flex-shrink: 0;`
const CardFoot = styled.div`display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 2px;`
const CardDate = styled.span`font-size: 11px; color: ${({ theme }) => theme.textDim}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`
const CardBtns = styled.div`display: flex; align-items: center; gap: 6px; flex-shrink: 0;`
const IconBtn = styled.button`
background: transparent;
border: 1px solid transparent;
color: ${({ theme }) => theme.textDim};
width: 28px;
height: 28px;
border-radius: 5px;
display: flex;
align-items: center;
justify-content: center;
cursor: pointer;
transition: color 0.15s, background 0.15s, border-color 0.15s;
&:hover { color: ${({ theme }) => theme.danger}; background: ${({ theme }) => theme.dangerDim}; border-color: rgba(241, 76, 76, 0.3); }
&:focus-visible { outline: 1px solid ${({ theme }) => theme.accent}; }
`

const SkeletonCard = styled.div<{ $delay: number }>`
height: 128px;
border-radius: 8px;
border: 1px solid ${({ theme }) => theme.borderSoft};
background: linear-gradient(100deg, ${({ theme }) => theme.bgElev} 40%, ${({ theme }) => theme.bgElev2} 50%, ${({ theme }) => theme.bgElev} 60%);
background-size: 220% 100%;
animation: ${shimmer} 1.4s ease infinite;
animation-delay: ${({ $delay }) => $delay}ms;
`

const EmptyWrap = styled.div`
margin: 34px auto 0;
max-width: 460px;
text-align: center;
padding: 50px 34px 44px;
border: 1px dashed ${({ theme }) => theme.border};
border-radius: 10px;
background: rgba(255, 255, 255, 0.012);
animation: ${cardIn} 0.4s ease backwards;
`
const EmptyIcon = styled.div`
width: 68px;
height: 68px;
margin: 0 auto 18px;
border-radius: 16px;
display: flex;
align-items: center;
justify-content: center;
background: ${({ theme }) => theme.accentDim};
color: ${({ theme }) => theme.accent};
box-shadow: 0 0 24px ${({ theme }) => theme.accentGlowSoft};
`
const EmptyTitle = styled.h2`margin: 0 0 8px; font-size: 16px; font-weight: 600;`
const EmptyText = styled.p`margin: 0 0 20px; color: ${({ theme }) => theme.textDim}; font-size: 12px; line-height: 1.65;`

const FormBody = styled.div`display: flex; flex-direction: column; gap: 10px;`
const FieldLabel = styled.label`font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.7px; color: ${({ theme }) => theme.textDim};`
const FieldHint = styled.p`margin: 0; font-size: 11px; line-height: 1.55; color: ${({ theme }) => theme.textDim};`
const FieldError = styled.p`margin: 0; font-size: 11px; color: ${({ theme }) => theme.dangerHover};`
const FormActions = styled.div`margin-top: 8px; display: flex; justify-content: flex-end; gap: 8px;`

const ResetBody = styled.div`display: flex; flex-direction: column; gap: 12px;`
const ResetWarn = styled.div`
display: flex;
gap: 12px;
align-items: flex-start;
padding: 12px 14px;
border: 1px solid rgba(241, 76, 76, 0.35);
background: ${({ theme }) => theme.dangerDim};
border-radius: 6px;
svg { color: ${({ theme }) => theme.danger}; flex-shrink: 0; margin-top: 1px; }
p { margin: 0; font-size: 12px; line-height: 1.6; color: ${({ theme }) => theme.text}; }
`
const ResetConfirmLabel = styled.label`font-size: 11px; color: ${({ theme }) => theme.textDim}; line-height: 1.5;
b { color: ${({ theme }) => theme.text}; font-family: ${({ theme }) => theme.mono}; }`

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

const RESET_WORD = 'RESET'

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
    return () => {
      mounted = false
    }
  }, [])

  const totalSize = databases.reduce((acc, db) => acc + db.size, 0)
  const lastActivity = databases.length > 0 ? databases[0].mtime : null
  const resetConfirmed = resetWord.trim().toUpperCase() === RESET_WORD

  const handleOpen = (name: string) => {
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
      <HomeInner>
        <HomeHeader>
          <TitleBlock>
            <H1>
              <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
                <ellipse cx="8" cy="3.2" rx="5.6" ry="2" stroke="currentColor" strokeWidth="1.3" />
                <path d="M2.4 3.2v9.6c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2V3.2" stroke="currentColor" strokeWidth="1.3" />
                <path d="M2.4 8c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              Bases de datos
              <CountPill>{databases.length}</CountPill>
            </H1>
            {dbDir && <HeaderMeta title={dbDir}>{dbDir}</HeaderMeta>}
          </TitleBlock>
          <HeaderActions>
            <GhostIconBtn onClick={() => fetchDatabases()} title="Actualizar listado">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M12 7a5 5 0 1 1-1.5-3.6M12 1.5V4h-2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Actualizar
            </GhostIconBtn>
            <GhostIconBtn $danger onClick={openReset} title="Restablecer el programa">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2 7a5 5 0 1 0 1.5-3.6M2 1.5V4h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Restablecer
            </GhostIconBtn>
            <Button $variant="primary" onClick={openCreate}>
              + Nueva base de datos
            </Button>
          </HeaderActions>
        </HomeHeader>

        {databases.length > 0 && (
          <StatsStrip>
            <Stat>
              <StatLabel>Bases</StatLabel>
              <StatValue>{databases.length}</StatValue>
            </Stat>
            <StatDivider />
            <Stat>
              <StatLabel>Almacenamiento</StatLabel>
              <StatValue>{fmtBytes(totalSize)}</StatValue>
            </Stat>
            <StatDivider />
            <Stat>
              <StatLabel>Ultima actividad</StatLabel>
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
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <ellipse cx="12" cy="5" rx="7.5" ry="2.8" stroke="currentColor" strokeWidth="1.6" />
                <path d="M4.5 5v14c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" stroke="currentColor" strokeWidth="1.6" />
                <path d="M12 14.5v5M9.5 17h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </EmptyIcon>
            <EmptyTitle>No hay bases de datos</EmptyTitle>
            <EmptyText>
              Crea tu primera base de datos para empezar a organizar la informacion de tu negocio.
              Todo se guarda localmente en tu equipo.
            </EmptyText>
            <Button $variant="primary" onClick={openCreate}>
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
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                      <ellipse cx="8" cy="3.2" rx="5.6" ry="2" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M2.4 3.2v9.6c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2V3.2" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M2.4 8c0 1.1 2.5 2 5.6 2s5.6-.9 5.6-2" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                  </DbIcon>
                  <CardName title={db.displayName}>{db.displayName}</CardName>
                  <SizeBadge>{fmtBytes(db.size)}</SizeBadge>
                </CardTop>
                <CardFoot>
                  <CardDate title={fmtDate(db.mtime)}>{relativeTime(db.mtime)}</CardDate>
                  <CardBtns>
                    <Button
                      $variant="primary"
                      $size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleOpen(db.name)
                      }}
                    >
                      Abrir
                    </Button>
                    <IconBtn
                      title="Eliminar base de datos"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(db.name)
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <path d="M2 3.5h10M5.5 3.5V2.2c0-.4.3-.7.7-.7h1.6c.4 0 .7.3.7.7v1.3M3 3.5l.6 8.3c0 .4.4.7.8.7h5.2c.4 0 .8-.3.8-.7l.6-8.3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </IconBtn>
                  </CardBtns>
                </CardFoot>
              </DbCard>
            ))}
          </DbGrid>
        )}
      </HomeInner>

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
            Se creara un archivo .sqlite en la carpeta de datos. Puedes usar letras, numeros,
            espacios, guiones y puntos.
          </FieldHint>
          {nameError && <FieldError>{nameError}</FieldError>}
          <FormActions>
            <Button $variant="ghost" onClick={closeCreate}>
              Cancelar
            </Button>
            <Button $variant="primary" onClick={handleCreate} disabled={creating || !newDbName.trim()}>
              {creating ? 'Creando...' : 'Crear'}
            </Button>
          </FormActions>
        </FormBody>
      </ModalDialog>

      <ModalDialog open={resetOpen} title="Restablecer programa" onClose={closeReset}>
        <ResetBody>
          <ResetWarn>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 3L2.5 20h19L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M12 9.5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="12" cy="17.2" r="1" fill="currentColor" />
            </svg>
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
            <Button $variant="ghost" onClick={closeReset}>
              Cancelar
            </Button>
            <Button $variant="danger" onClick={handleReset} disabled={!resetConfirmed || resetting}>
              {resetting ? 'Eliminando...' : 'Eliminar todo'}
            </Button>
          </FormActions>
        </ResetBody>
      </ModalDialog>
    </ViewSection>
  )
}
