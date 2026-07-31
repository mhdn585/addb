import { app, BrowserWindow, nativeTheme } from 'electron'
import path from 'path'
import { ensureDbDir } from './ipc/sqlite/connection'
import { registerDbHandlers } from './ipc/handlers/db.handlers'
import { registerTableHandlers } from './ipc/handlers/table.handlers'
import { registerInventoryHandlers } from './ipc/handlers/inventory.handlers'
import { registerRecordHandlers } from './ipc/handlers/record.handlers'
import { registerThemeHandlers } from './ipc/handlers/theme.handlers'

function backgroundColorForTheme(theme: string): string {
  return theme === 'light' ? '#ffffff' : '#1e1e1e'
}

function currentTheme(): string {
  return nativeTheme.themeSource === 'light' ? 'light' : 'dark'
}

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: backgroundColorForTheme(currentTheme()),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  mainWindow.setMenuBarVisibility(false)

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return
    mainWindow.maximize()
    mainWindow.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.disableHardwareAcceleration()

app.whenReady().then(() => {
  ensureDbDir()
  registerDbHandlers()
  registerTableHandlers()
  registerInventoryHandlers()
  registerRecordHandlers()
  registerThemeHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
