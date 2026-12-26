import { Bell, ChevronDown, LogOut, Menu, Moon, Plus, Search, Sun } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { logout } from '../../lib/http'
import { applyTheme, readTheme } from '../../lib/theme'
import { useSignOut } from '../session'
import { MAIN, TOOLS } from './nav'
import s from './layout.module.css'

function SearchBox() {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const q = pathname === '/busca' ? (params.get('q') ?? '') : ''
  const go = (value: string, replace: boolean) => navigate(`/busca?q=${encodeURIComponent(value)}`, { replace })
  return (
    <form role="search" className={s.search} onSubmit={(e: FormEvent) => e.preventDefault()}>
      <Search size={16} aria-hidden />
      <input type="search" aria-label="Buscar" placeholder="Buscar…" value={q} onChange={(e) => go(e.target.value, pathname === '/busca')} />
    </form>
  )
}

export function TopBar({ inbox, onMenu }: { inbox: number; onMenu: () => void }) {
  const [theme, setTheme] = useState(readTheme)
  const signOut = useSignOut()
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }
  return (
    <header className={s.top}>
      <button type="button" className={`btn icon ${s.burger}`} aria-label="Abrir menu" onClick={onMenu}><Menu size={20} /></button>
      <Link to="/" className={s.brand}>Estudos</Link>
      <nav aria-label="Principal" className={s.main}>
        {MAIN.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={s.tab}><Icon size={16} />{label}</NavLink>
        ))}
        <button type="button" className={s.tab} popoverTarget="tools">Ferramentas <ChevronDown size={15} /></button>
        <div id="tools" popover="auto" className={s.tools} onClick={(e) => e.currentTarget.hidePopover()}>
          {TOOLS.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={s.item}><Icon size={16} />{label}</NavLink>)}
        </div>
      </nav>
      <SearchBox />
      <Link to="/notas/nova" className="btn primary" aria-label="Criar nota"><Plus size={16} /><span className={s.wide}>Criar</span></Link>
      <button type="button" className="btn icon" aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={toggle}>
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <Link to="/?visao=entrada" className={`btn icon ${s.bell}`} aria-label={`Caixa de entrada: ${inbox}`}><Bell size={18} />{inbox > 0 && <span>{inbox}</span>}</Link>
      <button type="button" className={`btn icon ${s.wide}`} aria-label="Sair" title="Sair" onClick={() => void logout().then(signOut)}><LogOut size={18} /></button>
    </header>
  )
}
