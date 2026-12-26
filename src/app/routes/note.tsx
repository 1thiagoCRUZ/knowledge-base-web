import { useState } from 'react'
import { useParams } from 'react-router'
import { Loaded } from '../../components/ui/State'
import { useNote } from '../../features/notes/api'
import { NoteEditor } from '../../features/notes/components/NoteEditor'
import { Markdown } from '../../features/notes/components/Markdown'
import { useCategories, useTags } from '../../features/taxonomy/api'
import { renderAttachment } from '../renderAttachment'
import { NoteAside } from './note/NoteAside'
import { NoteArticle } from './note/NoteArticle'
import { NoteNav } from './note/NoteNav'
import s from './note/note.module.css'

function NotePage({ id }: { id: number }) {
  const note = useNote(id)
  const categories = useCategories().data ?? []
  const tags = useTags().data ?? []
  const [editing, setEditing] = useState(false)
  return (
    <Loaded query={note}>
      {(n) =>
        editing ? (
          <div className="page">
            <NoteEditor note={n} categories={categories} tags={tags} preview={(c) => <Markdown content={c} preview attachment={renderAttachment} />} onDone={() => setEditing(false)} />
          </div>
        ) : (
          <div className={s.layout}>
            <div className={s.side}><NoteNav note={n} /></div>
            <NoteArticle note={n} onEdit={() => setEditing(true)} />
            <NoteAside note={n} />
          </div>
        )
      }
    </Loaded>
  )
}

export default function NoteRoute() {
  const id = Number(useParams().id)
  return <NotePage key={id} id={id} />
}
