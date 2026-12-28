import { TrashIcon } from '@phosphor-icons/react'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { dateTime, duration } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import { useDeleteSession, usePomodoroStats, useSaveSettings, useSessions, useSettings } from '../api'
import { PHASE_LABEL } from '../phases'
import { TimerFace } from './TimerFace'

const NUMBERS = [
  ['focusMinutes', 'Foco (min)'], ['shortBreakMinutes', 'Pausa curta (min)'],
  ['longBreakMinutes', 'Pausa longa (min)'], ['cyclesUntilLongBreak', 'Focos até a pausa longa'],
] as const
const FLAGS = [['autoStartBreaks', 'Começar pausas sozinho'], ['autoStartFocus', 'Começar focos sozinho']] as const

function SettingsForm() {
  const settings = useSettings()
  const save = useSaveSettings()
  return (
    <Loaded query={settings}>
      {(data) => (
        <form className="panel stack" onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          save.mutate({
            ...Object.fromEntries(NUMBERS.map(([k]) => [k, Number(form.get(k))])),
            ...Object.fromEntries(FLAGS.map(([k]) => [k, form.has(k)])),
            timezone: String(form.get('timezone')),
          }, { onSuccess: () => toast('Preferências salvas') })
        }}>
          <h2>Durações</h2>
          {NUMBERS.map(([key, label]) => <label key={key} className="field">{label}<input className="input" type="number" min={1} name={key} defaultValue={data[key]} required /></label>)}
          {FLAGS.map(([key, label]) => <label key={key} className="check"><input type="checkbox" name={key} defaultChecked={data[key]} />{label}</label>)}
          <label className="field">Fuso horário<input className="input" name="timezone" defaultValue={data.timezone} required /></label>
          <button type="submit" className="btn">Salvar preferências</button>
        </form>
      )}
    </Loaded>
  )
}

export function FocusPage() {
  const stats = usePomodoroStats()
  const sessions = useSessions()
  const remove = useDeleteSession()
  const st = stats.data
  return (
    <Page title="Foco" hint={st && `Hoje: ${st.today.completedSessions} sessões, ${duration(st.today.focusMinutes)}. Em 14 dias: ${duration(st.total.focusMinutes)}.`}>
      <div className="two">
        <SettingsForm />
        <div className="stack">
          <div className="panel"><TimerFace /></div>
          <h2>Histórico</h2>
          <Loaded query={sessions}>
            {({ data }) => (
              <ul className="list single">
                {data.length === 0 && <Empty>Nenhuma sessão ainda.</Empty>}
                {data.map((x) => (
                  <li key={x.id} className="row">
                    <span className="grow"><strong>{PHASE_LABEL[x.type]}</strong> <span className="muted small">{dateTime(x.startedAt)} · {duration(Math.round(x.durationSeconds / 60))}{!x.completed && ' · interrompida'}</span></span>
                    <ConfirmButton className="btn icon" title="Excluir sessão" label={<TrashIcon size={15} />} question="Excluir esta sessão do histórico?" confirm="Excluir" onConfirm={() => remove.mutate(x.id)} />
                  </li>
                ))}
              </ul>
            )}
          </Loaded>
        </div>
      </div>
    </Page>
  )
}
