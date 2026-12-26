import { useState, type FormEvent } from 'react'
import type { NoteStatus } from '../../../types/api'
import { useImport } from '../api'

export function ImportNotes() {
  const importer = useImport()
  const [files, setFiles] = useState<File[]>([])
  const [status, setStatus] = useState<NoteStatus>('active')
  function submit(e: FormEvent) {
    e.preventDefault()
    importer.mutate({ files, status })
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <h2>Importar notas</h2>
      <label className="field">Arquivos .md, .txt ou .zip (inclusive cofre do Obsidian)
        <input className="input" type="file" multiple accept=".md,.markdown,.txt,.zip" onChange={(e) => setFiles([...(e.target.files ?? [])])} />
      </label>
      <label className="field">Onde colocar
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as NoteStatus)}>
          <option value="active">Notas</option>
          <option value="inbox">Caixa de entrada</option>
          <option value="archived">Arquivado</option>
        </select>
      </label>
      <button type="submit" className="btn" disabled={!files.length || importer.isPending}>{importer.isPending ? 'Importando…' : 'Importar'}</button>
      {importer.data && (
        <div role="status">
          <p>{importer.data.imported} nota(s) importada(s).</p>
          {importer.data.skipped.map((s) => <p key={s.file} className="muted small">{s.file}: {s.reason}</p>)}
        </div>
      )}
    </form>
  )
}
