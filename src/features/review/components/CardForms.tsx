import { useState, type FormEvent } from 'react'
import { toast } from '../../../lib/toast'
import { useBulkCards, useSaveCard, type Card } from '../api'

/** "pergunta :: resposta", uma por linha. */
const parseBulk = (text: string) =>
  text.split('\n').map((line) => line.split('::').map((p) => p.trim())).filter((p) => p.length === 2 && p[0] && p[1])
    .map(([front, back]) => ({ front, back }))

export function CardForm({ card, onDone }: { card?: Card; onDone?: () => void }) {
  const save = useSaveCard()
  const [front, setFront] = useState(card?.front ?? '')
  const [back, setBack] = useState(card?.back ?? '')
  function submit(e: FormEvent) {
    e.preventDefault()
    save.mutate({ id: card?.id, front, back }, {
      onSuccess: () => { setFront(''); setBack(''); toast('Ficha salva. Veja em "Minhas fichas".'); onDone?.() },
    })
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <h2>{card ? 'Editar ficha' : 'Nova ficha'}</h2>
      <label className="field">Pergunta (frente)<textarea className="input" required value={front} onChange={(e) => setFront(e.target.value)} /></label>
      <label className="field">Resposta (verso)<textarea className="input" required value={back} onChange={(e) => setBack(e.target.value)} /></label>
      <div className="row">
        <button type="submit" className="btn primary" disabled={save.isPending}>Salvar ficha</button>
        {card && <button type="button" className="btn" onClick={onDone}>Cancelar</button>}
      </div>
    </form>
  )
}

export function BulkForm() {
  const bulk = useBulkCards()
  const [text, setText] = useState('')
  const cards = parseBulk(text)
  return (
    <form className="panel stack" onSubmit={(e) => { e.preventDefault(); bulk.mutate({ cards }, { onSuccess: () => { setText(''); toast('Fichas criadas') } }) }}>
      <h2>Várias de uma vez</h2>
      <label className="field">Uma por linha: pergunta :: resposta<textarea className="input" value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button type="submit" className="btn" disabled={!cards.length || bulk.isPending}>Criar {cards.length || ''} fichas</button>
    </form>
  )
}
