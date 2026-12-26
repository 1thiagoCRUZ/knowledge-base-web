import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { shortDate } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useDeleteForever, useEmptyTrash, useRestoreNote, useTrash } from '../api'

export function TrashList() {
  const trash = useTrash()
  const restore = useRestoreNote()
  const destroy = useDeleteForever()
  const empty = useEmptyTrash()
  return (
    <Page title="Deletado" narrow actions={Boolean(trash.data?.data.length) && (
      <ConfirmButton className="btn danger" label="Esvaziar lixeira" question="Apagar todas as notas da lixeira? Não dá para desfazer." confirm="Apagar tudo" onConfirm={() => empty.mutate()} />
    )}>
      <Loaded query={trash}>
        {({ data }) =>
          data.length === 0 ? (
            <Empty>A lixeira está vazia.</Empty>
          ) : (
            <ul className="list">
              {data.map((n) => (
                <li key={n.id} className="spread">
                  <div className="grow"><strong>{n.title}</strong><p className="muted small">Excluída em {shortDate(n.deletedAt ?? n.updatedAt)}</p></div>
                  <button type="button" className="btn" onClick={() => restore.mutate(n.id, { onSuccess: () => toast('Nota restaurada') })}>Restaurar</button>
                  <ConfirmButton className="btn danger" label="Apagar" question={`Apagar "${n.title}" para sempre? Não dá para desfazer.`} confirm="Apagar para sempre" onConfirm={() => destroy.mutate(n.id)} />
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>
    </Page>
  )
}
