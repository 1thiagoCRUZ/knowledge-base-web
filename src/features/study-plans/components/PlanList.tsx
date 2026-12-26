import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { duration } from '../../../lib/format'
import { useCreatePlan, usePlans, type Plan } from '../api'
import s from './plans.module.css'

const FILTERS = { todos: 'Todos', andamento: 'Em progresso', novos: 'Não começados', concluidos: 'Concluídos' }
const stateOf = (p: Plan): keyof typeof FILTERS => (p.progress.percentDone === 100 ? 'concluidos' : p.progress.doneTopics > 0 ? 'andamento' : 'novos')

export function PlanList() {
  const plans = usePlans()
  const create = useCreatePlan()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<keyof typeof FILTERS>('todos')
  const [title, setTitle] = useState('')
  const [topics, setTopics] = useState('')
  const [description, setDescription] = useState('')
  const [ai, setAi] = useState(false)
  function submit(e: FormEvent) {
    e.preventDefault()
    const list = topics.split('\n').map((t) => t.trim()).filter(Boolean).map((t) => ({ title: t }))
    create.mutate({ title, aiEnabled: ai, ...(description.trim() && { description }), ...(list.length && { topics: list }) }, { onSuccess: (p) => navigate(`/planos/${p.id}`) })
  }
  return (
    <Page title="Planos de estudo" narrow hint="O que estudar, em que ordem e quanto falta.">
      <div className="split">
      <div className="stack">
      <div className="row">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <button key={f} type="button" className={filter === f ? 'btn primary' : 'btn'} aria-pressed={filter === f} onClick={() => setFilter(f)}>{FILTERS[f]}</button>
        ))}
      </div>
      <Loaded query={plans}>
        {(items) => {
          const shown = items.filter((p) => filter === 'todos' || stateOf(p) === filter)
          if (!shown.length) return <Empty>Nenhum plano aqui.</Empty>
          return (
            <ul className="list">
              {shown.map((p) => (
                <li key={p.id}>
                  <Link className={s.plan} to={`/planos/${p.id}`}>
                    <span className="spread"><strong>{p.title}{p.aiEnabled && <span className="pill"> IA</span>}</strong><span className="pill blue">{p.progress.percentDone}%</span></span>
                    {p.description && <span className="muted">{p.description}</span>}
                    <progress max={100} value={p.progress.percentDone} aria-label={`${p.progress.percentDone}% concluído`} />
                    <span className="small muted">{p.progress.doneTopics} de {p.progress.totalTopics} tópicos · {duration(p.progress.doneMinutes)} de {duration(p.progress.totalMinutes)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )
        }}
      </Loaded>
      </div>
      <form className="panel stack" onSubmit={submit}>
        <h2>Novo plano</h2>
        <label className="field">Título<input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="check"><input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} /> Deixar a IA montar o roteiro e gerar uma aula por dia</label>
        {ai && <label className="field">O que você quer aprender? Seu nível, objetivo…<textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></label>}
        <label className="field">{ai ? 'Tópicos (deixe em branco para a IA montar)' : 'Tópicos (um por linha)'}<textarea className="input" value={topics} onChange={(e) => setTopics(e.target.value)} /></label>
        <button type="submit" className="btn primary" disabled={create.isPending}>Criar plano</button>
      </form>
      </div>
    </Page>
  )
}
