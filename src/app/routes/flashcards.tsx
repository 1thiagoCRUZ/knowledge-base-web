import { Page } from '../../components/ui/Page'
import { Tabs } from '../../components/ui/Tabs'
import { BulkForm, CardForm } from '../../features/review/components/CardForms'
import { Deck } from '../../features/review/components/Deck'
import { Study } from '../../features/review/components/Study'
import { useTab } from '../../lib/useTab'

const TABS = { estudar: 'Estudar', cartoes: 'Minhas fichas', criar: 'Criar' }

export default function Flashcards() {
  const tab = useTab(Object.keys(TABS))
  return (
    <Page title="Flashcards" hint="Fichas de pergunta e resposta: você tenta lembrar, vira, e diz se acertou.">
      <Tabs tabs={TABS} active={tab} />
      {tab === 'estudar' && <Study />}
      {tab === 'cartoes' && <Deck />}
      {tab === 'criar' && <div className="cols"><CardForm /><BulkForm /></div>}
    </Page>
  )
}
