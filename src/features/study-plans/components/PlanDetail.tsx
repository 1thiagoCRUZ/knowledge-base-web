import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { duration } from '../../../lib/format'
import { useAddTopics, useDeletePlan, usePlan, useReorderTopics, useUpdatePlan, type Topic } from '../api'
import { TopicRow } from './TopicRow'

export function PlanDetail({ id, onFocus }: { id: number; onFocus: (topic: Topic) => void }) {
  const plan = usePlan(id)
  const add = useAddTopics(id)
  const update = useUpdatePlan(id)
  const remove = useDeletePlan()
  const reorder = useReorderTopics(id)
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [module, setModule] = useState('')

  function addTopic(e: FormEvent) {
    e.preventDefault()
    add.mutate([{ title, ...(module && { module }) }], { onSuccess: () => setTitle('') })
  }
  function rename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    update.mutate({ title: String(form.get('title')), description: String(form.get('description')) })
  }

  return (
    <Loaded query={plan}>
      {(p) => {
        const ids = p.topics.map((t) => t.id)
        const swap = (i: number, j: number) => {
          const next = [...ids]
          ;[next[i], next[j]] = [next[j], next[i]]
          reorder.mutate(next)
        }
        const modules = [...new Set(p.topics.map((t) => t.module ?? ''))]
        return (
          <Page title={p.title} narrow
            hint={`${p.progress.percentDone}% concluído · ${duration(p.progress.focusMinutes ?? 0)} de foco registrados`}
            actions={<>
              <Link className="btn" to="/planos">Todos os planos</Link>
              <ConfirmButton className="btn danger" label="Excluir plano" question="Excluir o plano e todos os tópicos?" confirm="Excluir" onConfirm={() => remove.mutate(id, { onSuccess: () => navigate('/planos') })} />
            </>}>
            <progress max={100} value={p.progress.percentDone} aria-label="Progresso" />
            <details className="panel">
              <summary>Editar título e descrição</summary>
              <form className="stack" style={{ marginTop: '1rem' }} onSubmit={rename}>
                <label className="field">Título<input className="input" name="title" required defaultValue={p.title} /></label>
                <label className="field">Descrição<textarea className="input" name="description" defaultValue={p.description ?? ''} /></label>
                <button type="submit" className="btn">Salvar plano</button>
              </form>
            </details>
            <form className="row" onSubmit={addTopic}>
              <input className="input grow" aria-label="Novo tópico" placeholder="Novo tópico" required value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className="input" aria-label="Módulo" placeholder="Módulo (opcional)" value={module} onChange={(e) => setModule(e.target.value)} />
              <button type="submit" className="btn primary">Adicionar</button>
            </form>
            {p.topics.length === 0 && <Empty>Adicione o primeiro tópico.</Empty>}
            {modules.map((m) => (
              <section key={m} className="stack">
                {m && <h2>{m}</h2>}
                <ul className="list">
                  {p.topics.map((t, i) => (t.module ?? '') === m && (
                    <TopicRow key={t.id} planId={id} topic={t} onFocus={onFocus}
                      move={{ up: i > 0 ? () => swap(i, i - 1) : undefined, down: i < ids.length - 1 ? () => swap(i, i + 1) : undefined }} />
                  ))}
                </ul>
              </section>
            ))}
          </Page>
        )
      }}
    </Loaded>
  )
}
