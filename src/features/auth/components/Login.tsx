import { useState, type FormEvent } from 'react'
import { login } from '../../../lib/http'
import s from './auth.module.css'

const DEV = import.meta.env.DEV

export function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState(DEV ? 'dev@local.test' : '')
  const [password, setPassword] = useState(DEV ? 'dev12345' : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      onLogin()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }
  return (
    <main className={s.screen}>
      <form className={`panel stack ${s.form}`} onSubmit={submit}>
        <h1>Estudos</h1>
        <label className="field">Email<input className="input" type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field">Senha<input className="input" type="password" name="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        {DEV && <p className="small muted">Login do modo dev já preenchido.</p>}
      </form>
    </main>
  )
}
