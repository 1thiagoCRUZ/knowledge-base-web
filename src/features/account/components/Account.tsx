import { useState, type FormEvent } from 'react'
import { Loaded } from '../../../components/ui/State'
import { fileSize } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useBackup, useExport, useHealth, useLogoutAll, useMe, usePassword, useSaveMe } from '../api'

export function Account({ onSignedOut }: { onSignedOut: () => void }) {
  const me = useMe()
  const health = useHealth()
  const saveMe = useSaveMe()
  const password = usePassword()
  const logoutAll = useLogoutAll()
  const exporter = useExport()
  const backup = useBackup()
  const [withFiles, setWithFiles] = useState(true)

  function profile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    saveMe.mutate({ name: String(f.get('name')), email: String(f.get('email')) }, { onSuccess: () => toast('Perfil salvo') })
  }
  function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    password.mutate(
      { currentPassword: String(f.get('current')), newPassword: String(f.get('next')) },
      { onSuccess: () => { form.reset(); toast('Senha alterada') } },
    )
  }

  return (
    <>
      <Loaded query={me}>
        {(u) => (
          <form className="panel stack" onSubmit={profile}>
            <h2>Perfil</h2>
            <label className="field">Nome<input className="input" name="name" defaultValue={u.name} required /></label>
            <label className="field">Email<input className="input" type="email" name="email" defaultValue={u.email} required /></label>
            <button type="submit" className="btn">Salvar perfil</button>
          </form>
        )}
      </Loaded>
      <form className="panel stack" onSubmit={change}>
        <h2>Senha</h2>
        <label className="field">Senha atual<input className="input" type="password" name="current" autoComplete="current-password" required /></label>
        <label className="field">Nova senha<input className="input" type="password" name="next" autoComplete="new-password" minLength={8} required /></label>
        <button type="submit" className="btn">Alterar senha</button>
        <button type="button" className="btn danger" onClick={() => logoutAll.mutate(undefined, { onSuccess: onSignedOut })}>Sair de todos os aparelhos</button>
      </form>
      <div className="panel stack">
        <h2>Seus dados</h2>
        <label className="check"><input type="checkbox" checked={withFiles} onChange={(e) => setWithFiles(e.target.checked)} />Incluir anexos</label>
        <button type="button" className="btn" disabled={exporter.isPending} onClick={() => exporter.mutate(withFiles)}>Baixar tudo (.zip)</button>
        <button type="button" className="btn" disabled={backup.isPending} onClick={() => backup.mutate()}>Fazer backup no servidor</button>
        {backup.data && <p className="small muted" role="status">Backup salvo: {backup.data.file} ({fileSize(backup.data.bytes)})</p>}
        <p className="small muted">API: {health.data?.status === 'ok' ? 'no ar' : health.error ? 'com problema' : 'verificando…'}</p>
      </div>
    </>
  )
}
