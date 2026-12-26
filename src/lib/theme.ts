export type Theme = 'dark' | 'light'
export const readTheme = (): Theme => (localStorage.getItem('sb.theme2') === 'dark' ? 'dark' : 'light')
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('sb.theme2', theme)
}
