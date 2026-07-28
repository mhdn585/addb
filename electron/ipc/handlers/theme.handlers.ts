import { ipcMain, nativeTheme, BrowserWindow } from 'electron'
import { VALID_THEMES } from '../schema/types'

const DARK_BACKGROUND = '#1e1e1e'
const LIGHT_BACKGROUND = '#ffffff'

function backgroundColorForTheme(theme: string): string {
  return theme === 'light' ? LIGHT_BACKGROUND : DARK_BACKGROUND
}

export function registerThemeHandlers(): void {
  ipcMain.handle('theme:set', async (_evt, theme: string) => {
    const safe = VALID_THEMES.includes(theme as never) ? theme : 'dark'
    nativeTheme.themeSource = safe as 'dark' | 'light'

    const win = BrowserWindow.getAllWindows()[0]
    if (win && !win.isDestroyed()) {
      win.setBackgroundColor(backgroundColorForTheme(safe))
    }

    return { ok: true, theme: safe }
  })

  ipcMain.handle('theme:get', async () => {
    const theme = nativeTheme.themeSource === 'light' ? 'light' : 'dark'
    return { theme }
  })
}
