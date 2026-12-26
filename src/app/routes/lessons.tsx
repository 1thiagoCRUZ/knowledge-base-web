import { Link } from 'react-router'
import { Tabs } from '../../components/ui/Tabs'
import { NoteList } from '../../features/notes/components/NoteList'
import { useTab } from '../../lib/useTab'

const TABS = { novas: 'Para revisar', aprovadas: 'Aprovadas', todas: 'Todas' }
const STATUS = { novas: 'inbox', aprovadas: 'active', todas: undefined } as const

export default function Lessons() {
  const tab = useTab(Object.keys(TABS)) as keyof typeof TABS
  return (
    <div className="page">
      <div className="spread">
        <Tabs tabs={TABS} active={tab} />
        <Link to="/webhooks">Ver o que chegou pelo webhook</Link>
      </div>
      <NoteList title="Aulas da IA" filters={{ source: 'n8n', status: STATUS[tab] }}
        empty="Nenhuma aula aqui. Elas chegam pelo webhook do n8n e aparecem sozinhas." />
    </div>
  )
}
