import { toast } from '../../../lib/toast'
import type { Note } from '../../../types/api'
import { useRestoreNote, useTrashNote, useUpdateNote } from '../api'

/** Ações de uma nota, com o mesmo texto em qualquer tela. */
export function useNoteActions() {
  const update = useUpdateNote()
  const trash = useTrashNote()
  const restore = useRestoreNote()
  return {
    favorite: (n: Note) => update.mutate({ id: n.id, isFavorite: !n.isFavorite }),
    pin: (n: Note) => update.mutate({ id: n.id, isPinned: !n.isPinned }),
    archive: (n: Note) =>
      update.mutate(
        { id: n.id, status: n.status === 'archived' ? 'active' : 'archived' },
        { onSuccess: () => toast(n.status === 'archived' ? 'Nota desarquivada' : 'Nota arquivada') },
      ),
    approve: (n: Note) => update.mutate({ id: n.id, status: 'active' }, { onSuccess: () => toast('Aula aprovada') }),
    remove: (n: Note, after?: () => void) =>
      trash.mutate(n.id, {
        onSuccess: () => {
          after?.()
          toast('Nota movida para a lixeira', { label: 'Desfazer', run: () => restore.mutate(n.id) })
        },
      }),
  }
}
