import { Page } from '../../components/ui/Page'
import { Deliveries } from '../../features/integrations/components/Deliveries'
import { Setup } from '../../features/integrations/components/Setup'

export default function Webhooks() {
  return (
    <Page title="Webhook n8n" hint="Receba as aulas geradas pelos seus fluxos do n8n.">
      <div className="split">
        <section className="stack"><h2>Entregas</h2><Deliveries /></section>
        <aside className="stack"><h2>Como enviar</h2><Setup /></aside>
      </div>
    </Page>
  )
}
