import { useState } from 'react'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Loaded } from '../../../components/ui/State'
import { dateTime } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useRestoreVersion, useVersion, useVersions } from '../api'
import s from './notes.module.css'

export function Versions({ noteId }: { noteId: number }) {
  const [open, setOpen] = useState<number | null>(null)
  const versions = useVersions(noteId)
  const version = useVersion(noteId, open)
  const restore = useRestoreVersion(noteId)
  return (
    <Loaded query={versions} lines={1}>
      {(items) =>
        items.length === 0 ? (
          <p className="muted small">Nenhuma versão anterior.</p>
        ) : (
          <ul className={s.plain}>
            {items.map((v) => (
              <li key={v.id} className="stack">
                <button type="button" className="btn" aria-expanded={open === v.id} onClick={() => setOpen(open === v.id ? null : v.id)}>
                  {dateTime(v.createdAt)}
                </button>
                {open === v.id && version.data && (
                  <>
                    <pre className={s.versionText}>{version.data.content}</pre>
                    <ConfirmButton label="Restaurar esta versão" question="Substituir o texto atual por esta versão? O atual também fica no histórico." confirm="Restaurar"
                      onConfirm={() => restore.mutate(v.id, { onSuccess: () => toast('Versão restaurada') })} />
                  </>
                )}
              </li>
            ))}
          </ul>
        )
      }
    </Loaded>
  )
}
