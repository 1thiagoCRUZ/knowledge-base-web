import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Page } from '../../../components/ui/Page'
import { excerpt, shortDate } from '../../../lib/format'
import { useDay, useMonth, useOpenDay, useOpenToday } from '../api'
import { isoDate, monthDays, shiftMonth } from '../calendar'
import s from './daily.module.css'

export function Calendar() {
  const [params, setParams] = useSearchParams()
  const [today] = useState(() => isoDate(new Date()))
  const selected = params.get('dia') ?? today
  const month = params.get('mes') ?? selected.slice(0, 7)
  const notes = useMonth(month)
  const day = useDay(selected)
  const openDay = useOpenDay()
  const openToday = useOpenToday()
  const navigate = useNavigate()
  const has = new Set(notes.data?.map((n) => n.date))
  const go = (note: { id: number }) => navigate(`/notas/${note.id}`)
  const label = new Date(`${month}-01T12:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  return (
    <Page title="Diário" narrow actions={<button type="button" className="btn primary" onClick={() => openToday.mutate(undefined, { onSuccess: go })}>Abrir nota de hoje</button>}>
      <div className="split">
      <div className="panel stack">
        <div className="spread">
          <button type="button" className="btn icon" aria-label="Mês anterior" onClick={() => setParams({ mes: shiftMonth(month, -1), dia: selected })}><CaretLeftIcon size={18} /></button>
          <h2>{label}</h2>
          <button type="button" className="btn icon" aria-label="Próximo mês" onClick={() => setParams({ mes: shiftMonth(month, 1), dia: selected })}><CaretRightIcon size={18} /></button>
        </div>
        <div className={s.grid}>
          {['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((d) => <span key={d} className="small muted">{d}</span>)}
          {monthDays(month).map((date, i) => date === null ? <span key={i} /> : (
            <button key={date} type="button" className={s.day} data-has={has.has(date)} data-today={date === today} aria-pressed={date === selected}
              aria-label={`${shortDate(date)}${has.has(date) ? ', com nota' : ''}`} onClick={() => setParams({ mes: month, dia: date })}>
              {Number(date.slice(8))}
            </button>
          ))}
        </div>
      </div>
      <div className="panel stack">
        <h2>{shortDate(selected)}</h2>
        {day.data ? (
          <>
            <p className="muted">{excerpt(day.data.content, 300) || 'Nota em branco.'}</p>
            <button type="button" className="btn" onClick={() => go(day.data!)}>Abrir nota</button>
          </>
        ) : (
          <button type="button" className="btn" disabled={day.isPending} onClick={() => openDay.mutate(selected, { onSuccess: go })}>Criar nota deste dia</button>
        )}
      </div>
      </div>
    </Page>
  )
}
