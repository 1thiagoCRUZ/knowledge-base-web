import { Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { shortDate } from '../../../lib/format'
import { useDebounced } from '../../../lib/useDebounced'
import { useBulkCards, useCard, useCards, useCardStats, useDeleteCard, useSaveCard, type Card } from '../api'

/** "pergunta :: resposta", uma por linha. */
const parseBulk = (text: string) =>
  text.split('\n').map((line) => line.split('::').map((p) => p.trim())).filter((p) => p.length === 2 && p[0] && p[1])
    .map(([front, back]) => ({ front, back }))

function CardForm({ card, onDone }: { card?: Card; onDone: () => void }) {
  const save = useSaveCard()
  const [front, setFront] = useState(card?.front ?? '')
  const [back, setBack] = useState(card?.back ?? '')
  function submit(e: FormEvent) {
    e.preventDefault()
    save.mutate({ id: card?.id, front, back }, { onSuccess: () => { setFront(''); setBack(''); onDone() } })
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <h2>{card ? 'Editar cartão' : 'Novo cartão'}</h2>
      <label className="field">Frente<textarea className="input" required value={front} onChange={(e) => setFront(e.target.value)} /></label>
      <label className="field">Verso<textarea className="input" required value={back} onChange={(e) => setBack(e.target.value)} /></label>
      <div className="row">
        <button type="submit" className="btn primary" disabled={save.isPending}>Salvar cartão</button>
        {card && <button type="button" className="btn" onClick={onDone}>Cancelar</button>}
      </div>
    </form>
  )
}

function BulkForm() {
  const bulk = useBulkCards()
  const [text, setText] = useState('')
  const cards = parseBulk(text)
  return (
    <form className="panel stack" onSubmit={(e) => { e.preventDefault(); bulk.mutate({ cards }, { onSuccess: () => setText('') }) }}>
      <h2>Criar em lote</h2>
      <label className="field">Uma por linha: pergunta :: resposta<textarea className="input" value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button type="submit" className="btn" disabled={!cards.length || bulk.isPending}>Criar {cards.length || ''} cartões</button>
    </form>
  )
}

export function CardManager() {
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')
  const [editing, setEditing] = useState<number | null>(null)
  const state = params.get('estado') ?? ''
  const page = Number(params.get('pagina') ?? 1)
  const search = useDebounced(text.trim())
  const cards = useCards({ search, state, page })
  const card = useCard(editing)
  const stats = useCardStats()
  const save = useSaveCard()
  const remove = useDeleteCard()
  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); if (key !== 'pagina') p.delete('pagina'); return p }, { replace: true })
  const c = stats.data

  return (
    <Page title="Cartões" hint={c && `${c.cards.newCards} novos · ${c.cards.learning} aprendendo · ${c.cards.review} em revisão · retenção ${c.retentionPercent === null ? 'sem dados' : `${c.retentionPercent}%`}`}>
      <div className="two">
        <div className="stack">
          {editing !== null && card.data ? <CardForm key={card.data.id} card={card.data} onDone={() => setEditing(null)} /> : <CardForm onDone={() => {}} />}
          <BulkForm />
        </div>
        <div className="stack">
          <div className="row">
            <input type="search" className="input grow" aria-label="Buscar cartões" placeholder="Buscar cartões…" value={text} onChange={(e) => { setText(e.target.value); set('q', e.target.value) }} />
            <select className="input" aria-label="Estado" value={state} onChange={(e) => set('estado', e.target.value)}>
              <option value="">Todos</option><option value="new">Novos</option><option value="learning">Aprendendo</option><option value="review">Em revisão</option>
            </select>
          </div>
          <Loaded query={cards}>
            {({ data, meta }) => (
              <>
                {data.length === 0 && <Empty>Nenhum cartão encontrado.</Empty>}
                <ul className="list">
                  {data.map((item) => (
                    <li key={item.id} className="row">
                      <div className="grow">
                        <strong>{item.front}</strong><p className="muted">{item.back}</p>
                        <p className="small muted">{item.suspended ? 'Suspenso' : `Próxima: ${shortDate(item.dueOn)}`}{item.articleId && <> · <Link to={`/notas/${item.articleId}`}>ver nota</Link></>}</p>
                      </div>
                      <button type="button" className="btn icon" aria-label="Editar cartão" onClick={() => setEditing(item.id)}><Pencil size={15} /></button>
                      <button type="button" className="btn icon" aria-label={item.suspended ? 'Reativar' : 'Suspender'} onClick={() => save.mutate({ id: item.id, suspended: !item.suspended })}>
                        {item.suspended ? <Play size={15} /> : <Pause size={15} />}
                      </button>
                      <ConfirmButton className="btn icon" title="Excluir cartão" label={<Trash2 size={15} />} question="Excluir este cartão e o histórico dele?" confirm="Excluir" onConfirm={() => remove.mutate(item.id)} />
                    </li>
                  ))}
                </ul>
                {meta.totalPages > 1 && (
                  <div className="row">
                    <button type="button" className="btn" disabled={page <= 1} onClick={() => set('pagina', String(page - 1))}>Anterior</button>
                    <span className="small muted num">{page} de {meta.totalPages}</span>
                    <button type="button" className="btn" disabled={page >= meta.totalPages} onClick={() => set('pagina', String(page + 1))}>Próxima</button>
                  </div>
                )}
              </>
            )}
          </Loaded>
        </div>
      </div>
    </Page>
  )
}
