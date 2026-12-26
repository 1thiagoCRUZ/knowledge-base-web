import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { duration } from '../../../lib/format'
import { useAddTopics, useDeletePlan, usePlan, useReorderTopics, useUpdatePlan, type Topic } from '../api'
import s from './plans.module.css'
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
    update.mutate({ title: String(form.get('title')), description: String(form.get('description')), aiEnabled: form.has('ai') })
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
        return (
          <Page title={p.title} narrow
            hint={`${p.progress.percentDone}% concluído · ${duration(p.progress.focusMinutes ?? 0)} de foco registrados`}
            actions={<>
              <Link className="btn" to="/planos">Todos os planos</Link>
              <ConfirmButton className="btn danger" label="Excluir plano" question="Excluir o plano e todos os tópicos?" confirm="Excluir" onConfirm={() => remove.mutate(id, { onSuccess: () => navigate('/planos') })} />
            </>}>
            <progress max={100} value={p.progress.percentDone} aria-label="Progresso" />
            <div className="split">
              <div className="stack">
                {p.topics.length === 0 ? (
                  <Empty>{p.aiEnabled ? 'Aguardando a IA montar o roteiro. O n8n confere a cada 15 minutos.' : 'Adicione o primeiro tópico ao lado.'}</Empty>
                ) : (
                  <div className={s.scroll}>
                    <table className={s.table}>
                      <thead>
                        <tr><th>Nº</th><th>Tópico</th><th>Módulo</th><th>Status</th><th>Previsto</th><th>Aula</th><th><span className="sr-only">Ações</span></th></tr>
                      </thead>
                      <tbody>
                        {p.topics.map((t, i) => (
                          <TopicRow key={t.id} planId={id} topic={t} number={i + 1} onFocus={onFocus}
                            move={{ up: i > 0 ? () => swap(i, i - 1) : undefined, down: i < ids.length - 1 ? () => swap(i, i + 1) : undefined }} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <aside className="stack">
                <form className="panel stack" onSubmit={addTopic}>
                  <h2>Novo tópico</h2>
                  <label className="field">Título<input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} /></label>
                  <label className="field">Módulo (opcional)<input className="input" value={module} onChange={(e) => setModule(e.target.value)} /></label>
                  <button type="submit" className="btn primary">Adicionar</button>
                </form>
                <form className="panel stack" onSubmit={rename}>
                  <h2>Sobre o plano</h2>
                  <label className="field">Título<input className="input" name="title" required defaultValue={p.title} /></label>
                  <label className="field">Descrição<textarea className="input" name="description" defaultValue={p.description ?? ''} /></label>
                  <label className="check"><input type="checkbox" name="ai" defaultChecked={p.aiEnabled} /> A IA gera uma aula por dia</label>
                  <button type="submit" className="btn">Salvar plano</button>
                </form>
              </aside>
            </div>
          </Page>
        )
      }}
    </Loaded>
  )
}
