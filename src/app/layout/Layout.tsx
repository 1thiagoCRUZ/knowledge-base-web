import { ListIcon } from '@phosphor-icons/react'
import { useCallback, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { useLessonAlerts } from '../../features/integrations/useLessonAlerts'
import { useNotes } from '../../features/notes/api'
import { TimerButton } from '../../features/pomodoro/components/TimerButton'
import { Spine } from './Spine'
import s from './layout.module.css'

export function Layout() {
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()
  const inbox = useNotes({ status: 'inbox' }, 1).data?.total ?? 0
  useLessonAlerts(useCallback((id: number) => void navigate(`/notas/${id}`), [navigate]))
  return (
    <div className={s.notebook}>
      <a className={s.skip} href="#main">Ir para o conteúdo</a>
      <header className={s.mobileBar}>
        <button type="button" className="btn icon" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><ListIcon size={20} /></button>
        <Link to="/" className={s.brand}>Caderno</Link>
      </header>
      <div className={s.spine} data-open={menu} onClick={(e) => { if ((e.target as Element).closest('a')) setMenu(false) }}>
        <Spine inbox={inbox} />
      </div>
      <main id="main" className={s.sheet}><Outlet /></main>
      <TimerButton />
      <ScrollRestoration />
    </div>
  )
}
