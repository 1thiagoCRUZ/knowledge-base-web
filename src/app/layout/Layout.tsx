import { useCallback, useState } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { useLessonAlerts } from '../../features/integrations/useLessonAlerts'
import { useNotes } from '../../features/notes/api'
import { TimerButton } from '../../features/pomodoro/components/TimerButton'
import { MAIN, TOOLS } from './nav'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import s from './layout.module.css'

export function Layout() {
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const inbox = useNotes({ status: 'inbox' }, 1).data?.total ?? 0
  useLessonAlerts(useCallback((id: number) => void navigate(`/notas/${id}`), [navigate]))
  const collections = pathname === '/' || pathname === '/lixeira'
  return (
    <>
      <a className={s.skip} href="#main">Ir para o conteúdo</a>
      <TopBar inbox={inbox} onMenu={() => setMenu(!menu)} />
      <div className={collections ? s.body : s.bodyFull}>
        <div className={s.side} data-open={menu} data-collections={collections} onClick={(e) => { if ((e.target as Element).closest('a')) setMenu(false) }}>
          <nav aria-label="Seções" className={s.mobileNav}>
            {[...MAIN, ...TOOLS].map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} className={s.item}><Icon size={16} />{label}</NavLink>)}
          </nav>
          {collections && <Sidebar inbox={inbox} />}
        </div>
        <main id="main" className={s.content}><Outlet /></main>
      </div>
      <TimerButton />
      <ScrollRestoration />
    </>
  )
}
