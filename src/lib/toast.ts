export interface ToastItem {
  id: number
  text: string
  action?: { label: string; run: () => void }
}

let current: ToastItem | null = null
let timer = 0
const listeners = new Set<() => void>()
const emit = (next: ToastItem | null) => {
  current = next
  listeners.forEach((l) => l())
}

export function toast(text: string, action?: ToastItem['action']) {
  window.clearTimeout(timer)
  emit({ id: Date.now(), text, action })
  timer = window.setTimeout(() => emit(null), action ? 9000 : 5000)
}
export const dismissToast = () => emit(null)
export const toastStore = {
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
  get: () => current,
}
