import { useCallback, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Loaded } from '../../components/ui/State'
import { useNote } from '../../features/notes/api'
import { withWikiLinks } from '../../features/notes/components/wikilinks'
import { Deck } from '../../features/slides/components/Deck'
import { renderAttachment } from '../renderAttachment'

export default function Present() {
  const id = Number(useParams().id)
  const note = useNote(id)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const onIndex = useCallback((i: number) => setParams({ slide: String(i + 1) }, { replace: true }), [setParams])
  const onExit = useCallback(() => void navigate(`/notas/${id}`), [navigate, id])
  const title = note.data?.title
  useEffect(() => {
    if (title) document.title = title
  }, [title])
  return (
    <Loaded query={note}>
      {(n) => <Deck content={withWikiLinks(n.content)} index={(Number(params.get('slide')) || 1) - 1} onIndex={onIndex} onExit={onExit} attachment={renderAttachment} />}
    </Loaded>
  )
}
