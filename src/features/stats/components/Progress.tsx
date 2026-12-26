import { useSearchParams } from 'react-router'
import { Page } from '../../../components/ui/Page'
import { Loaded } from '../../../components/ui/State'
import { duration, plural, shortDate } from '../../../lib/format'
import { useStudyStats, type Day } from '../api'
import s from './stats.module.css'

const METRICS = { focusMinutes: 'Minutos de foco', flashcardReviews: 'Cartões revisados', topicsCompleted: 'Tópicos concluídos', notesReviewed: 'Notas relidas' } as const
type Metric = keyof typeof METRICS

function Bars({ days, metric }: { days: Day[]; metric: Metric }) {
  const max = Math.max(...days.map((d) => d[metric]), 1)
  return (
    <figure className={s.figure}>
      <figcaption className="small muted">{METRICS[metric]} por dia (máximo: {max})</figcaption>
      <div className={s.bars}>
        {days.map((d) => (
          <div key={d.date} className={s.slot} title={`${shortDate(d.date)}: ${d[metric]}`}>
            <span style={{ height: `${(d[metric] / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="spread small muted"><span>{shortDate(days[0].date)}</span><span>{shortDate(days[days.length - 1].date)}</span></div>
      <table className="sr-only">
        <caption>{METRICS[metric]}</caption>
        <tbody>{days.map((d) => <tr key={d.date}><th>{shortDate(d.date)}</th><td>{d[metric]}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}

export function Progress() {
  const [params, setParams] = useSearchParams()
  const days = Number(params.get('dias') ?? 30)
  const metric = (params.get('medida') ?? 'focusMinutes') as Metric
  const stats = useStudyStats(days)
  const set = (key: string, value: string) => setParams((p) => { p.set(key, value); return p }, { replace: true })
  return (
    <Page title="Progresso" narrow actions={<>
      <select className="input" aria-label="Medida" value={metric} onChange={(e) => set('medida', e.target.value)}>
        {Object.entries(METRICS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select className="input" aria-label="Período" value={days} onChange={(e) => set('dias', e.target.value)}>
        {[7, 30, 90].map((d) => <option key={d} value={d}>{d} dias</option>)}
      </select>
    </>}>
      <Loaded query={stats}>
        {({ streak, totals, daily, byPlan, byTag }) => (
          <>
            <p className="panel">
              Sequência atual de <strong>{plural(streak.current, 'dia', 'dias')}</strong> (recorde: {streak.longest}). No período: {duration(totals.focusMinutes)} de foco, {plural(totals.flashcardReviews, 'cartão revisado', 'cartões revisados')}, {plural(totals.topicsCompleted, 'tópico concluído', 'tópicos concluídos')}, {plural(totals.notesReviewed, 'nota relida', 'notas relidas')}, em {plural(totals.activeDays, 'dia ativo', 'dias ativos')}.
            </p>
            <div className="split">
            <div className="panel"><Bars days={daily} metric={metric} /></div>
            <aside className="stack">
            {[['Foco por plano', byPlan.map((p) => [p.title, p.focusMinutes])], ['Foco por tag', byTag.map((t) => [t.name ?? t.slug ?? '', t.focusMinutes])]].map(([title, rows]) =>
              (rows as [string, number][]).length > 0 && (
                <section key={title as string} className="stack">
                  <h2>{title as string}</h2>
                  <ul className="list single">{(rows as [string, number][]).map(([name, minutes]) => <li key={name} className="spread"><span>{name}</span><span className="num">{duration(minutes)}</span></li>)}</ul>
                </section>
              ))}
            </aside>
            </div>
          </>
        )}
      </Loaded>
    </Page>
  )
}
