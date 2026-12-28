import { PauseIcon, PencilSimpleIcon, PlayIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Empty, Loaded } from '../../../components/ui/State'
import { shortDate } from '../../../lib/format'
import { useDebounced } from '../../../lib/useDebounced'
import { useCard, useCards, useDeleteCard, useSaveCard } from '../api'
import { CardForm } from './CardForms'
import { FlipCard } from './FlipCard'
import s from './review.module.css'

/** Todas as fichas, para ver, virar e editar. */
export function Deck() {
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const page = Number(params.get('pagina') ?? 1)
  const search = useDebounced(text.trim())
  const cards = useCards({ search, page })
  const card = useCard(editing)
  const save = useSaveCard()
  const remove = useDeleteCard()
  const goto = (n: number) => setParams((p) => { p.set('pagina', String(n)); return p }, { replace: true })
  return (
    <div className="stack">
      <input type="search" className="input" aria-label="Buscar fichas" placeholder="Buscar fichas…" value={text} onChange={(e) => { setText(e.target.value); if (page > 1) goto(1) }} />
      {editing !== null && card.data && <CardForm key={card.data.id} card={card.data} onDone={() => setEditing(null)} />}
      <Loaded query={cards}>
        {({ data, meta }) => (
          <>
            {data.length === 0 && <Empty>Nenhuma ficha. Crie a primeira na aba "Criar".</Empty>}
            <div className={s.deck}>
              {data.map((item) => (
                <div key={item.id} className="stack">
                  <FlipCard front={item.front} back={item.back} />
                  <div className="row">
                    <span className="grow small muted">
                      {item.suspended ? 'Suspensa' : `Revisar em ${shortDate(item.dueOn)}`}
                      {item.articleId && <> · <Link to={`/notas/${item.articleId}`}>ver página</Link></>}
                    </span>
                    <button type="button" className="btn icon" aria-label="Editar ficha" onClick={() => setEditing(item.id)}><PencilSimpleIcon size={15} /></button>
                    <button type="button" className="btn icon" aria-label={item.suspended ? 'Reativar' : 'Suspender'} onClick={() => save.mutate({ id: item.id, suspended: !item.suspended })}>
                      {item.suspended ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
                    </button>
                    <ConfirmButton className="btn icon" title="Excluir ficha" label={<TrashIcon size={15} />} question="Excluir esta ficha e o histórico dela?" confirm="Excluir" onConfirm={() => remove.mutate(item.id)} />
                  </div>
                </div>
              ))}
            </div>
            {meta.totalPages > 1 && (
              <div className="row">
                <button type="button" className="btn" disabled={page <= 1} onClick={() => goto(page - 1)}>Anterior</button>
                <span className="small muted num">{page} de {meta.totalPages}</span>
                <button type="button" className="btn" disabled={page >= meta.totalPages} onClick={() => goto(page + 1)}>Próxima</button>
              </div>
            )}
          </>
        )}
      </Loaded>
    </div>
  )
}
