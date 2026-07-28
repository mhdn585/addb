export function fmtBytes(n: number): string {
  if (n < 1024) return n + ' B'
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB'
  return (n / 1048576).toFixed(1) + ' MB'
}

export function fmtDate(d: string | Date): string {
  try {
    return new Date(d).toLocaleString()
  } catch {
    return ''
  }
}

export function formatValue(val: unknown, type: string): string {
  if (type === 'BOOLEAN') {
    if (val === 1 || val === true) return 'true'
    if (val === 0 || val === false) return 'false'
  }
  return String(val)
}
