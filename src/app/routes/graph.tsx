import { useSearchParams } from 'react-router'
import { Page } from '../../components/ui/Page'
import { Empty, Loaded } from '../../components/ui/State'
import { useGraph } from '../../features/graph/api'
import { GraphView } from '../../features/graph/components/GraphView'
import { plural } from '../../lib/format'

export default function Graph() {
  const [params, setParams] = useSearchParams()
  const includeArchived = params.has('arquivadas')
  const includeUnresolved = !params.has('soexistentes')
  const graph = useGraph({ includeArchived, includeUnresolved })
  const toggle = (key: string, on: boolean) => setParams((p) => { if (on) p.set(key, '1'); else p.delete(key); return p }, { replace: true })
  return (
    <Page title="Grafo" hint={graph.data && `${plural(graph.data.nodes.length, 'nota', 'notas')}, ${plural(graph.data.edges.length, 'ligação', 'ligações')}. Role ou faça pinça para ampliar, arraste para mover, clique para abrir.`}
      actions={<>
        <label className="check"><input type="checkbox" checked={includeArchived} onChange={(e) => toggle('arquivadas', e.target.checked)} />Arquivadas</label>
        <label className="check"><input type="checkbox" checked={includeUnresolved} onChange={(e) => toggle('soexistentes', !e.target.checked)} />Notas ainda não criadas</label>
      </>}>
      <Loaded query={graph}>
        {(data) => (data.nodes.length ? <div className="panel"><GraphView data={data} /></div> : <Empty>Crie notas e ligue com [[Título]].</Empty>)}
      </Loaded>
    </Page>
  )
}
