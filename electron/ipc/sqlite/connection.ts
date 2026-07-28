import path from 'path'
import fs from 'fs'
import { app } from 'electron'
import { assertValidDbName, dbFileName } from './validation'

function getDbDir(): string {
  return path.join(app.getPath('userData'), 'databases')
}

export function ensureDbDir(): void {
  const dir = getDbDir()
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export function dbPath(name: string): string {
  const safe = assertValidDbName(name)
  return path.join(getDbDir(), dbFileName(safe))
}

export { getDbDir }
