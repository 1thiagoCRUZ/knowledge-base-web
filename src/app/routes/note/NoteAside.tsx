import { Link } from 'react-router'
import { headings, slugify } from '../../../features/notes/components/wikilinks'
import { Attachments } from '../../../features/attachments/components/Attachments'
import { useGraph } from '../../../features/graph/api'
import { GraphView } from '../../../features/graph/components/GraphView'
import { useBacklinks } from '../../../features/notes/api'
import { Versions } from '../../../features/notes/components/Versions'
import { useCardsFromNote, useCards, useNoteDone, useNotePlan } from '../../../features/review/api'
import { FlipCard } from '../../../features/review/components/FlipCard'
import { shortDate } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import type { Note } from '../../../types/api'
import { NoteNav } from './NoteNav'
import s from './note.module.css'

function Study({ note }: { note: Note }) {
  const cards = useCards({ articleId: note.id, page: 1 })
  const fromNote = useCardsFromNote()
  const plan = useNotePlan()
  const done = useNoteDone()
  const inRotation = note.nextReviewOn !== null
  return (
    <div className="stack">
      {cards.data?.data.map((c) => <FlipCard key={c.id} front={c.front} back={c.back} />)}
      <p className="small muted">
        {cards.data?.meta.total ?? 0} fichas desta página.
        {inRotation ? ` Reler em ${shortDate(note.nextReviewOn!)}.` : ' Fora da releitura.'}
      </p>
      <button type="button" className="btn" disabled={fromNote.isPending} onClick={() => fromNote.mutate(note.id, { onSuccess: () => toast('Fichas geradas') })}>Gerar fichas do texto</button>
      <Link className="btn" to="/flashcards?aba=cartoes">Ver todas as fichas</Link>
      <button type="button" className="btn" onClick={() => plan.mutate({ id: note.id, enabled: !inRotation })}>{inRotation ? 'Parar de reler' : 'Agendar releitura'}</button>
      {inRotation && <button type="button" className="btn" onClick={() => done.mutate({ id: note.id, rating: 'good' }, { onSuccess: () => toast('Leitura registrada') })}>Marcar como relida</button>}
    </div>
  )
}

export function NoteAside({ note }: { note: Note }) {
  const graph = useGraph({ center: note.id, depth: 1 })
  const backlinks = useBacklinks(note.id)
  const sections = headings(note.content)
  return (
    <aside className={s.aside} aria-label="Conexões e ferramentas">
      {sections.length > 1 && (
        <nav className="panel" aria-label="Nesta página">
          <strong>Nesta página</strong>
          <ul className={s.toc}>{sections.map((h) => <li key={h}><a href={`#${slugify(h)}`}>{h}</a></li>)}</ul>
        </nav>
      )}
      <section className="panel stack">
        <h2>Conexões</h2>
        {graph.data && graph.data.nodes.length > 1 ? <GraphView data={graph.data} current={note.id} compact /> : <p className="small muted">Sem ligações. Escreva [[Título]] no texto.</p>}
        {backlinks.data?.map((b) => (
          <p key={b.note.id}><Link to={`/notas/${b.note.id}`}>{b.note.title}</Link><br /><span className="small muted">{b.context?.replace(/\[\[|\]\]/g, '')}</span></p>
        ))}
      </section>
      <details className="panel"><summary>Na mesma série ou categoria</summary><NoteNav note={note} /></details>
      <details className="panel"><summary>Estudo e revisão</summary><Study note={note} /></details>
      <details className="panel"><summary>Arquivos</summary><Attachments articleId={note.id} /></details>
      <details className="panel"><summary>Histórico de versões</summary><Versions noteId={note.id} /></details>
    </aside>
  )
}
