import { CaretDownIcon, SignOutIcon, MoonIcon, PlusIcon, MagnifyingGlassIcon, SunIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { logout } from '../../lib/http'
import { applyTheme, readTheme } from '../../lib/theme'
import { useSignOut } from '../session'
import { Collections } from './Collections'
import { MAIN, TOOLS } from './nav'
import s from './layout.module.css'

function SearchBox() {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const q = pathname === '/busca' ? (params.get('q') ?? '') : ''
  return (
    <form role="search" className={s.search} onSubmit={(e) => e.preventDefault()}>
      <MagnifyingGlassIcon size={16} aria-hidden />
      <input type="search" aria-label="Buscar" placeholder="Buscar no caderno…" value={q}
        onChange={(e) => void navigate(`/busca?q=${encodeURIComponent(e.target.value)}`, { replace: pathname === '/busca' })} />
    </form>
  )
}

/** Capa e índice do caderno: as seções são divisórias. */
export function Spine({ inbox }: { inbox: number }) {
  const [theme, setTheme] = useState(readTheme)
  const [more, setMore] = useState(false)
  const signOut = useSignOut()
  const { pathname } = useLocation()
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }
  const open = more || TOOLS.some((t) => t.to === pathname)
  return (
    <>
      <div className="spread">
        <Link to="/" className={s.brand}>Caderno</Link>
        <div>
          <button type="button" className="btn icon" aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={toggle}>
            {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>
          <button type="button" className="btn icon" aria-label="Sair" title="Sair" onClick={() => void logout().then(signOut)}><SignOutIcon size={17} /></button>
        </div>
      </div>
      <SearchBox />
      <Link to="/notas/nova" className="btn primary"><PlusIcon size={16} />Nova página</Link>
      <nav aria-label="Seções" className={s.nav}>
        {MAIN.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={s.item}>
            {({ isActive }) => (<>
            <Icon size={20} weight={isActive ? 'fill' : 'duotone'} /><span className="grow">{label}</span>
            {to === '/' && inbox > 0 && <span className={s.count} title="Na caixa de entrada">{inbox}</span>}
            </>)}
          </NavLink>
        ))}
      </nav>
      {pathname === '/' && <Collections />}
      <nav aria-label="Ferramentas" className={`${s.nav} ${s.more}`}>
        <button type="button" className={s.item} aria-expanded={open} onClick={() => setMore(!open)}>Mais <CaretDownIcon size={15} /></button>
        {open && TOOLS.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={s.item}>{({ isActive }) => <><Icon size={20} weight={isActive ? 'fill' : 'duotone'} />{label}</>}</NavLink>)}
      </nav>
    </>
  )
}
