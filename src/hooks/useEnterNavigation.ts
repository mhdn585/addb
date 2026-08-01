const FIELD_SELECTOR =
  'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])'

const SELECTABLE_INPUT_TYPES = new Set([
  'text',
  'search',
  'url',
  'tel',
  'email',
  'password',
  'number'
])

function isVisible(el: HTMLElement): boolean {
  return el.offsetParent !== null
}

function selectIfTextLike(el: HTMLElement): void {
  if (!(el instanceof HTMLInputElement)) return
  if (SELECTABLE_INPUT_TYPES.has(el.type)) {
    el.select()
  }
}

export function focusNextField(current: HTMLElement, container: HTMLElement | null): boolean {
  if (!container) return false
  const fields = Array.from(
    container.querySelectorAll<HTMLElement>(FIELD_SELECTOR)
  ).filter(isVisible)
  if (fields.length === 0) return false
  const index = fields.indexOf(current)
  if (index === -1) {
    const first = fields[0]
    first.focus()
    selectIfTextLike(first)
    return true
  }
  if (index < fields.length - 1) {
    const next = fields[index + 1]
    next.focus()
    selectIfTextLike(next)
    return true
  }
  return false
}
