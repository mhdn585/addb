import { useCallback, useState } from 'react'
import styled, { ThemeProvider } from 'styled-components'
import { lightTheme, darkTheme } from '@/styles/theme'
import GlobalStyles from '@/styles/GlobalStyles'
import { Topbar } from '@/components/layout/Topbar'
import { StatusBar } from '@/components/layout/StatusBar'
import { HomeView } from '@/components/home/HomeView'
import { DatabaseView } from '@/components/database/DatabaseView'
import { Modal } from '@/components/common/Modal'
import { ToastContainer } from '@/components/common/Toast'
import { useUiStore } from '@/stores/uiStore'
import { useDbStore } from '@/stores/dbStore'
import { useTableStore } from '@/stores/tableStore'
import { useKeyboard } from '@/hooks/useKeyboard'

const Main = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
`

export default function App() {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light')
  const currentView = useUiStore((s) => s.currentView)
  const setView = useUiStore((s) => s.setView)
  const openTypeSelect = useUiStore((s) => s.openTypeSelect)
  const currentDb = useDbStore((s) => s.currentDb)
  const currentTable = useTableStore((s) => s.currentTable)

  useKeyboard({})

  const handleHome = useCallback(() => {
    setView('home')
    useDbStore.getState().setCurrentDb(null)
    useTableStore.getState().reset()
  }, [setView])

  const handleNewTable = useCallback(() => {
    openTypeSelect()
  }, [openTypeSelect])

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const breadcrumbParts = (() => {
    const parts: string[] = ['Inicio']
    if (currentView === 'database' && currentDb) {
      parts.push(currentDb)
      if (currentTable) parts.push(currentTable)
    }
    return parts
  })()

  return (
    <ThemeProvider theme={themeMode === 'light' ? lightTheme : darkTheme}>
      <GlobalStyles />
      <Topbar
        breadcrumbParts={breadcrumbParts}
        onHome={handleHome}
        onNewTable={handleNewTable}
        showNewTable={currentView === 'database'}
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
      />
      <Main>
        {currentView === 'home' && <HomeView />}
        {currentView === 'database' && <DatabaseView />}
      </Main>
      <StatusBar />
      <Modal />
      <ToastContainer />
    </ThemeProvider>
  )
}
