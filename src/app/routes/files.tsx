import { Page } from '../../components/ui/Page'
import { Attachments } from '../../features/attachments/components/Attachments'

export default function Files() {
  return (
    <Page title="Arquivos" narrow hint="Anexos de todas as notas.">
      <div className="panel"><Attachments /></div>
    </Page>
  )
}
