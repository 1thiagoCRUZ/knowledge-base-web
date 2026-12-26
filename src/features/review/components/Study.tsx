import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Empty, Loaded } from '../../../components/ui/State'
import { plural } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useCards, useGrade, useNoteDone, useQueue, useToday, type Card, type Grade, type Queue } from '../api'
import { FlipCard } from './FlipCard'
import s from './review.module.css'

const GRADES: [Grade, string][] = [['again', 'Errei'], ['hard', 'Difícil'], ['good', 'Bom'], ['easy', 'Fácil']]
const when = (days: number) => (days === 0 ? 'volta hoje' : `volta em ${plural(days, 'dia', 'dias')}`)

/** Espaço vira a ficha; 1 a 4 respondem. */
function useKeys(flip: () => void, answer: (index: number) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== document.body) return
      if (e.code === 'Space') { e.preventDefault(); flip() }
      if (/^[1-4]$/.test(e.key)) answer(Number(e.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
}

function Scheduled({ card }: { card: Queue['cards'][number] }) {
  const [shown, setShown] = useState(false)
  const grade = useGrade()
  const answer = (i: number) => { if (shown && !grade.isPending) grade.mutate({ id: card.id, grade: GRADES[i][0] }) }
  useKeys(() => setShown((v) => !v), answer)
  return (
    <div className={s.stage}>
      <FlipCard big front={card.front} back={card.back} flipped={shown} onFlip={() => setShown(!shown)} />
      {shown ? (
        <div className={s.grades}>
          {GRADES.map(([value, label], i) => (
            <button key={value} type="button" className="btn" disabled={grade.isPending} onClick={() => answer(i)}>
              <span>{label}<small className="muted">{when(card.preview[value])}</small></span>
            </button>
          ))}
        </div>
      ) : <p className="muted">Pense na resposta e clique na ficha (ou aperte espaço).</p>}
    </div>
  )
}

/** Folhear os cartões sem mexer no agendamento. */
function Practice({ cards, onClose }: { cards: Card[]; onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const card = cards[index % cards.length]
  const next = () => { setShown(false); setIndex((i) => i + 1) }
  useKeys(() => setShown((v) => !v), () => {})
  return (
    <div className={s.stage}>
      <p className="muted small">Treino livre: {(index % cards.length) + 1} de {cards.length}. Não muda as datas de revisão.</p>
      <FlipCard key={card.id} big front={card.front} back={card.back} flipped={shown} onFlip={() => setShown(!shown)} />
      <div className="row">
        <button type="button" className="btn primary" onClick={next}>Próxima ficha</button>
        <button type="button" className="btn" onClick={onClose}>Parar treino</button>
      </div>
    </div>
  )
}

export function Study() {
  const queue = useQueue()
  const all = useCards({ page: 1 })
  const today = useToday()
  const done = useNoteDone()
  const [practice, setPractice] = useState(false)
  const rate = (id: number, rating: 'again' | 'good') => done.mutate({ id, rating }, { onSuccess: () => toast('Leitura registrada') })
  const deck = all.data?.data ?? []

  if (practice && deck.length) return <Practice cards={deck} onClose={() => setPractice(false)} />
  return (
    <div className="split">
      <div className="panel stack">
      <Loaded query={queue}>
        {({ cards }) => cards[0] ? (
          <>
            <p className="muted">{plural(cards.length, 'ficha para hoje', 'fichas para hoje')}. Quanto melhor você lembrar, mais tempo ela demora a voltar.</p>
            <Scheduled key={`${cards[0].id}-${queue.dataUpdatedAt}`} card={cards[0]} />
          </>
        ) : <Empty>Você zerou as fichas de hoje.</Empty>}
      </Loaded>
      </div>
      <aside className="stack">
      <section className="panel stack">
        <h2>Treino livre</h2>
        <p className="muted small">Folheie as {all.data?.meta.total ?? 0} fichas sem mexer nas datas de revisão.</p>
        <button type="button" className="btn" disabled={!deck.length} onClick={() => setPractice(true)}>Treinar todas quando quiser</button>
      </section>
      {Boolean(today.data?.notes.total) && (
        <section className="panel stack">
          <h2>Páginas para reler</h2>
          <ul className="list single">
            {today.data?.notes.items.map((n) => (
              <li key={n.id} className="spread">
                <Link className="grow" to={`/notas/${n.id}`}>{n.title}</Link>
                <div className="row">
                  <button type="button" className="btn" onClick={() => rate(n.id, 'again')}>Esqueci</button>
                  <button type="button" className="btn" onClick={() => rate(n.id, 'good')}>Lembrei</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      </aside>
    </div>
  )
}
