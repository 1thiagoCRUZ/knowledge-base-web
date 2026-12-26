import { Page } from '../../components/ui/Page'
import { Tabs } from '../../components/ui/Tabs'
import { Deliveries } from '../../features/integrations/components/Deliveries'
import { Setup } from '../../features/integrations/components/Setup'
import { useTab } from '../../lib/useTab'

const TABS = { entregas: 'Entregas', enviar: 'Como enviar' }

export default function Webhooks() {
  const tab = useTab(Object.keys(TABS))
  return (
    <Page title="Webhook n8n" narrow hint="Receba as aulas geradas pelos seus fluxos do n8n.">
      <Tabs tabs={TABS} active={tab} />
      {tab === 'entregas' ? <Deliveries /> : <Setup />}
    </Page>
  )
}
