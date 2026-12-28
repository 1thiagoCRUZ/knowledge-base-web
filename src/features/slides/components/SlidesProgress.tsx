import { CheckIcon, CircleNotchIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { SlidesJob } from '../api'
import s from './progress.module.css'

const ORDER = { reading: 0, busy: 0, writing: 1, saving: 2 }

function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const seconds = Math.max(0, Math.round((now - Date.parse(since)) / 1000))
  return <span className={s.time}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
}

export function SlidesProgress({ job }: { job: SlidesJob | undefined }) {
  if (!job || job.status === 'idle') return null
  if (job.status === 'error') return <p className={`${s.box} ${s.error}`} role="alert">{job.message} Clique em Gerar slides para tentar de novo.</p>
  if (job.status === 'done') return <p className={s.box}>Os slides desta nota estão prontos. <Link to={`/notas/${job.noteId}`}>Abrir</Link></p>

  const current = ORDER[job.step]
  const steps = [
    job.step === 'busy' ? 'Gemini ocupado, tentando de novo' : 'IA pensando nos slides',
    job.step === 'writing' ? `Escrevendo os slides: no slide ${job.slide}` : 'Escrevendo os slides',
    'Salvando na base',
  ]
  return (
    <div className={s.box}>
      <div className={s.head}>
        <strong>Gerando slides</strong>
        <Elapsed since={job.startedAt} />
      </div>
      <ol className={s.steps} aria-live="polite">
        {steps.map((label, i) => (
          <li key={i} data-state={i < current ? 'done' : i === current ? 'current' : 'todo'}>
            <span className={s.mark}>{i < current ? <CheckIcon size={14} /> : i === current ? <CircleNotchIcon size={14} className={s.spin} /> : null}</span>
            {label}
          </li>
        ))}
      </ol>
      <p className="small muted">Pode levar alguns minutos. Se sair desta nota, a geração continua.</p>
    </div>
  )
}
