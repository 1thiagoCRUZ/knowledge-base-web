import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { plural } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useGrade, useNoteDone, useQueue, useToday, type Grade, type Queue } from '../api'
import s from './review.module.css'

const GRADES: [Grade, string][] = [['again', 'Errei'], ['hard', 'Difícil'], ['good', 'Bom'], ['easy', 'Fácil']]
const when = (days: number) => (days === 0 ? 'hoje' : plural(days, 'dia', 'dias'))

function Flash({ card }: { card: Queue['cards'][number] }) {
  const [shown, setShown] = useState(false)
  const grade = useGrade()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== document.body) return
      if (e.code === 'Space') { e.preventDefault(); setShown(true) }
      const option = GRADES[Number(e.key) - 1]
      if (shown && option && !grade.isPending) grade.mutate({ id: card.id, grade: option[0] })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, card.id, grade])
  return (
    <div className={`panel ${s.flash}`}>
      <p className={s.front}>{card.front}</p>
      {!shown ? (
        <button type="button" className="btn primary" onClick={() => setShown(true)}>Mostrar resposta (espaço)</button>
      ) : (
        <>
          <p className={s.back}>{card.back}</p>
          <div className={s.grades}>
            {GRADES.map(([value, label], i) => (
              <button key={value} type="button" className="btn" disabled={grade.isPending} onClick={() => grade.mutate({ id: card.id, grade: value })}>
                <span>{label}<small className="muted">{i + 1} · {when(card.preview[value])}</small></span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function ReviewSession() {
  const queue = useQueue()
  const today = useToday()
  const done = useNoteDone()
  const rate = (id: number, rating: 'again' | 'good' | 'easy') =>
    done.mutate({ id, rating }, { onSuccess: () => toast('Leitura registrada') })
  return (
    <Page title="Revisar" narrow hint={queue.data && plural(queue.data.cards.length, 'cartão na fila', 'cartões na fila')}
      actions={<Link className="btn" to="/cartoes">Gerenciar cartões</Link>}>
      <Loaded query={queue}>
        {({ cards }) => (cards[0] ? <Flash key={`${cards[0].id}-${queue.dataUpdatedAt}`} card={cards[0]} /> : <Empty>Nenhum cartão para hoje.</Empty>)}
      </Loaded>
      {Boolean(today.data?.notes.total) && (
        <section className="stack">
          <h2>Notas para reler</h2>
          <ul className="list">
            {today.data?.notes.items.map((n) => (
              <li key={n.id} className="spread">
                <Link className="grow" to={`/notas/${n.id}`}>{n.title}</Link>
                <div className="row">
                  <button type="button" className="btn" onClick={() => rate(n.id, 'again')}>Esqueci</button>
                  <button type="button" className="btn" onClick={() => rate(n.id, 'good')}>Lembrei</button>
                  <button type="button" className="btn" onClick={() => rate(n.id, 'easy')}>Fácil</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  )
}
