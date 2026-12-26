import { useNavigate, useSearchParams } from 'react-router'
import { Page } from '../../components/ui/Page'
import { Markdown } from '../../features/notes/components/Markdown'
import { NoteEditor } from '../../features/notes/components/NoteEditor'
import { useCategories, useTags } from '../../features/taxonomy/api'
import { renderAttachment } from '../renderAttachment'

export default function NewNote() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const categories = useCategories().data ?? []
  const tags = useTags().data ?? []
  const title = params.get('titulo') ?? ''
  return (
    <Page title="Nova nota">
      <NoteEditor key={title} initialTitle={title} categories={categories} tags={tags}
        preview={(content) => <Markdown content={content} preview attachment={renderAttachment} />}
        onDone={(note) => navigate(note ? `/notas/${note.id}` : '/', { replace: true })} />
    </Page>
  )
}
