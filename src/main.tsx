import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/source-sans-3'
import './styles/base.css'
import { App } from './app/App'
import { applyTheme, readTheme } from './lib/theme'

applyTheme(readTheme())
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
