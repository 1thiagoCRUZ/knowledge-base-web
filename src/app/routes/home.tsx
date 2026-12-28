import { useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { AudioNote } from '../../features/audio/components/AudioNote'
import { noteQuery, useCapture, type NoteFilters } from '../../features/notes/api'
import { NoteList } from '../../features/notes/components/NoteList'
import { QuickCapture } from '../../features/notes/components/QuickCapture'
import { useCategories } from '../../features/taxonomy/api'
import { toast } from '../../lib/toast'

const VIEWS: Record<string, { title: string; filters: NoteFilters; empty: string }> = {
  entrada: { title: 'Caixa de entrada', filters: { status: 'inbox' }, empty: 'Caixa de entrada vazia. Aulas da IA e capturas rápidas caem aqui.' },
  favoritas: { title: 'Favoritos', filters: { favorite: true }, empty: 'Marque uma nota com a estrela para achar aqui.' },
  arquivadas: { title: 'Arquivado', filters: { status: 'archived' }, empty: 'Nada arquivado.' },
}

export default function Home() {
  const [params] = useSearchParams()
  const client = useQueryClient()
  const capture = useCapture()
  const category = params.get('categoria')
  const tag = params.get('tag')
  const name = useCategories().data?.find((c) => String(c.id) === category)?.name
  const view = VIEWS[params.get('visao') ?? ''] ?? {
    title: tag ? `#${tag}` : category ? (name ?? 'Categoria') : 'Recentes',
    filters: { ...(category && { categoryId: category }), ...(tag && { tag }) },
    empty: 'Nenhuma nota aqui. Use "Criar" ou a captura rápida.',
  }
  // No hover, baixa a tela e os dados da nota antes do clique.
  const warm = (id: number) => {
    void import('./note')
    void client.prefetchQuery(noteQuery(id))
  }
  // Categoria e tag têm título próprio; as demais visões são as abas.
  const tabs = !category && !tag && (
    <nav aria-label="Filtrar páginas" className="segmented">
      <h1 className="sr-only">{view.title}</h1>
      {[['', 'Recentes'], ['entrada', 'Caixa de entrada'], ['favoritas', 'Favoritas'], ['arquivadas', 'Arquivadas']].map(([id, label]) => (
        <Link key={id} to={id ? `/?visao=${id}` : '/'} replace aria-current={(params.get('visao') ?? '') === id ? 'page' : undefined}>{label}</Link>
      ))}
    </nav>
  )
  return (
    <div className="page">
      <QuickCapture />
      <AudioNote saving={capture.isPending}
        onSave={(text, done) => capture.mutate(text, { onSuccess: () => { done(); toast('Guardada na caixa de entrada') } })} />
      <NoteList title={view.title} heading={tabs || undefined} filters={view.filters} empty={view.empty} onIntent={warm} />
    </div>
  )
}
