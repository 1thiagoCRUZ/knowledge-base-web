import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Empty, Loaded } from '../../../components/ui/State'
import { dateTime } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useDeliveries, useDelivery, useReplay } from '../api'
import s from './integrations.module.css'

const OUTCOME = { created: 'Criada', updated: 'Atualizada', conflict: 'Não sobrescrita', error: 'Erro' }

export function Deliveries() {
  const [outcome, setOutcome] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<number | null>(null)
  const deliveries = useDeliveries({ outcome, page })
  const detail = useDelivery(open)
  const replay = useReplay()
  return (
    <div className="stack">
      <select className="input" style={{ justifySelf: 'start' }} aria-label="Resultado" value={outcome} onChange={(e) => { setOutcome(e.target.value); setPage(1) }}>
        <option value="">Todos os resultados</option>
        {Object.entries(OUTCOME).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <Loaded query={deliveries}>
        {({ data, meta }) => (
          <>
            {data.length === 0 && <Empty>Nada recebido ainda. Veja na aba "Como enviar" o que configurar no n8n.</Empty>}
            <ul className="list single">
              {data.map((d) => {
                const good = d.outcome === 'created' || d.outcome === 'updated'
                return (
                  <li key={d.id} className="stack">
                    <div className="row">
                      {good ? <CheckCircleIcon size={18} color="var(--ok)" aria-hidden /> : <XCircleIcon size={18} color="var(--danger)" aria-hidden />}
                      <div className="grow">
                        <strong>{d.title ?? d.error ?? 'Sem título'}</strong>
                        <p className="small muted">{OUTCOME[d.outcome]} · HTTP {d.httpStatus} · {d.externalId}{d.replayOf && ` · reprocesso de #${d.replayOf}`}</p>
                        {d.error && <p className="small" style={{ color: 'var(--danger)' }}>{d.error}</p>}
                      </div>
                      <span className="small muted num">{dateTime(d.createdAt)}</span>
                      {d.articleId && <Link className="btn" to={`/notas/${d.articleId}`}>Abrir aula</Link>}
                      <button type="button" className="btn" aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)}>Corpo</button>
                      <button type="button" className="btn" disabled={replay.isPending} onClick={() => replay.mutate(d.id, { onSuccess: () => toast('Entrega reprocessada') })}>Reprocessar</button>
                    </div>
                    {open === d.id && detail.data && <pre className={s.code}>{JSON.stringify(detail.data.payload, null, 2)}</pre>}
                  </li>
                )
              })}
            </ul>
            {meta.totalPages > 1 && (
              <div className="row">
                <button type="button" className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Mais recentes</button>
                <button type="button" className="btn" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>Mais antigas</button>
              </div>
            )}
          </>
        )}
      </Loaded>
    </div>
  )
}
