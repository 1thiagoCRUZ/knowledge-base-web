export type Theme = 'dark' | 'light'
export const readTheme = (): Theme => (localStorage.getItem('sb.theme') === 'light' ? 'light' : 'dark')
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('sb.theme', theme)
}
