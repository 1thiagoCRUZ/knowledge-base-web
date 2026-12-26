import { ArrowDown, ArrowUp, Pencil, Timer, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { duration } from '../../../lib/format'
import { useDeleteTopic, useUpdateTopic, type Priority, type Topic, type TopicStatus } from '../api'

const STATUS: Record<TopicStatus, string> = { todo: 'A fazer', in_progress: 'Estudando', done: 'Concluído' }
const PRIORITY: Record<Priority, string> = { low: 'Baixa', medium: 'Média', high: 'Alta' }

interface Props { planId: number; topic: Topic; move?: { up?: () => void; down?: () => void }; onFocus: (topic: Topic) => void }

export function TopicRow({ planId, topic, move, onFocus }: Props) {
  const update = useUpdateTopic(planId)
  const remove = useDeleteTopic(planId)
  const [editing, setEditing] = useState(false)

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    update.mutate({
      id: topic.id,
      title: text('title'),
      module: text('module'),
      notes: text('notes'),
      priority: text('priority') as Priority,
      ...(text('minutes') && { estimatedMinutes: Number(text('minutes')) }),
      ...(text('note') && { articleId: Number(text('note')) }),
    }, { onSuccess: () => setEditing(false) })
  }

  return (
    <li className="stack">
      <div className="row">
        <select className="input" aria-label={`Status de ${topic.title}`} value={topic.status} onChange={(e) => update.mutate({ id: topic.id, status: e.target.value as TopicStatus })}>
          {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <div className="grow">
          <strong>{topic.title}</strong>
          <p className="small muted">
            Prioridade {PRIORITY[topic.priority].toLowerCase()}
            {topic.estimatedMinutes ? ` · previsto ${duration(topic.estimatedMinutes)}` : ''}
            {topic.focusMinutes ? ` · focado ${duration(topic.focusMinutes)}` : ''}
            {topic.articleId && <> · <Link to={`/notas/${topic.articleId}`}>aula</Link></>}
          </p>
          {topic.notes && <p className="small">{topic.notes}</p>}
        </div>
        <button type="button" className="btn" onClick={() => onFocus(topic)}><Timer size={15} /> Focar</button>
        {move && <>
          <button type="button" className="btn icon" aria-label="Subir" disabled={!move.up} onClick={move.up}><ArrowUp size={15} /></button>
          <button type="button" className="btn icon" aria-label="Descer" disabled={!move.down} onClick={move.down}><ArrowDown size={15} /></button>
        </>}
        <button type="button" className="btn icon" aria-label="Editar tópico" aria-pressed={editing} onClick={() => setEditing(!editing)}><Pencil size={15} /></button>
        <ConfirmButton className="btn icon" title="Excluir tópico" label={<Trash2 size={15} />} question={`Excluir o tópico "${topic.title}"?`} confirm="Excluir" onConfirm={() => remove.mutate(topic.id)} />
      </div>
      {editing && (
        <form className="stack" onSubmit={save}>
          <label className="field">Título<input className="input" name="title" required defaultValue={topic.title} /></label>
          <label className="field">Módulo<input className="input" name="module" defaultValue={topic.module ?? ''} /></label>
          <label className="field">Prioridade<select className="input" name="priority" defaultValue={topic.priority}>{Object.entries(PRIORITY).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="field">Minutos previstos<input className="input" name="minutes" type="number" min={1} defaultValue={topic.estimatedMinutes ?? ''} /></label>
          <label className="field">Número da nota ligada<input className="input" name="note" type="number" min={1} defaultValue={topic.articleId ?? ''} /></label>
          <label className="field">Anotações<textarea className="input" name="notes" defaultValue={topic.notes ?? ''} /></label>
          <button type="submit" className="btn primary">Salvar tópico</button>
        </form>
      )}
    </li>
  )
}
