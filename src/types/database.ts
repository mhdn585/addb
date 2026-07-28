export interface DbInfo {
  name: string
  displayName: string
  size: number
  mtime: string
}

export interface DbCreateResult {
  ok: boolean
  name: string
  displayName: string
}

export interface OkResult {
  ok: boolean
}
