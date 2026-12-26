import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { PaperDate } from '../../../components/ui/PaperDate'
import { toast } from '../../../lib/toast'
import type { Category, Note, Tag } from '../../../types/api'
import { useCreateNote, useUpdateNote } from '../api'
import { UnsavedGuard } from './UnsavedGuard'
import s from './notes.module.css'

interface Props {
  note?: Note
  initialTitle?: string
  categories: Category[]
  tags: Tag[]
  preview: (content: string) => ReactNode
  onDone: (note: Note | null) => void
}

export function NoteEditor({ note, initialTitle = '', categories, tags, preview, onDone }: Props) {
  const create = useCreateNote()
  const update = useUpdateNote()
  const [form, setForm] = useState({
    title: note?.title ?? initialTitle,
    content: note?.content ?? '',
    categoryId: note?.categoryId ?? 0,
    aliases: note?.aliases.join(', ') ?? '',
    series: note?.series ?? '',
    position: note?.seriesPosition?.toString() ?? '',
    slug: note?.slug ?? '',
  })
  const [tagIds, setTagIds] = useState(note?.tags.map((t) => t.id) ?? [])
  const [showPreview, setShowPreview] = useState(false)
  const [today] = useState(() => new Date().toISOString())
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const [initial] = useState(() => JSON.stringify([form, tagIds]))
  const dirty = JSON.stringify([form, tagIds]) !== initial
  // Salvar ou descartar de propósito não pode disparar o aviso.
  const leaving = useRef(false)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function leave(saved: Note | null) {
    leaving.current = true
    onDone(saved)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const input = {
      title: form.title.trim(),
      content: form.content,
      tagIds,
      aliases: form.aliases.split(',').map((a) => a.trim()).filter(Boolean),
      // null limpa o campo; omitir manteria o valor antigo.
      categoryId: Number(form.categoryId) || null,
      series: form.series.trim() || null,
      seriesPosition: Number(form.position) || null,
      ...(form.slug.trim() && { slug: form.slug.trim() }),
    }
    // Erros viram toast pelo cache de mutações.
    const saved = await (note ? update.mutateAsync({ id: note.id, ...input }) : create.mutateAsync(input)).catch(() => null)
    if (!saved) return
    toast('Nota salva')
    leave(saved)
  }

  return (
    <form className={s.editor} onSubmit={submit}>
      <div className="stack">
        <div className="spread">
          <div className="segmented">
            <button type="button" aria-pressed={!showPreview} onClick={() => setShowPreview(false)}>Escrever</button>
            <button type="button" aria-pressed={showPreview} onClick={() => setShowPreview(true)}>Pré-visualizar</button>
          </div>
          <div className="row">
            <button type="button" className="btn" onClick={() => (dirty ? setConfirming(true) : leave(null))}>Cancelar</button>
            <button type="submit" className="btn primary" disabled={create.isPending || update.isPending}>Salvar nota</button>
          </div>
        </div>
        <div className={`paper ${s.sheet}`}>
          <PaperDate iso={note?.createdAt ?? today} label={note ? 'Criada em' : 'Hoje'} />
          <label className="sr-only" htmlFor="title">Título</label>
          {/* Área de texto para o título comprido descer de linha; Enter não cria parágrafo. */}
          <textarea id="title" rows={1} className={s.titleInput} placeholder="Título da nota…" required maxLength={255} value={form.title}
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value.replace(/\n/g, ' ') }))} />
          {showPreview ? preview(form.content) : (
            <>
              <label className="sr-only" htmlFor="content">Conteúdo em Markdown</label>
              <textarea id="content" className={s.content} placeholder="Escreva em Markdown. Use [[Título]] para ligar notas." value={form.content} onChange={set('content')} />
            </>
          )}
        </div>
      </div>
      <aside className="stack">
        <div className="panel stack">
          <h2>Configurações</h2>
          <label className="field">Categoria
            <select className="input" value={form.categoryId} onChange={set('categoryId')}>
              <option value={0}>Sem categoria</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="field">Série<input className="input" value={form.series} onChange={set('series')} /></label>
          <label className="field">Posição na série<input className="input" type="number" min={1} value={form.position} onChange={set('position')} /></label>
          <label className="field">Outros nomes (separados por vírgula)<input className="input" value={form.aliases} onChange={set('aliases')} /></label>
          <label className="field">Slug<input className="input" value={form.slug} onChange={set('slug')} /></label>
        </div>
        <div className="panel stack">
          <h2>Tags</h2>
          {tags.length === 0 && <p className="muted small">Crie tags em Organizar.</p>}
          <div className="row">
            {tags.map((t) => (
              <button key={t.id} type="button" className={tagIds.includes(t.id) ? 'pill blue' : 'pill'} aria-pressed={tagIds.includes(t.id)}
                onClick={() => setTagIds((ids) => (ids.includes(t.id) ? ids.filter((i) => i !== t.id) : [...ids, t.id]))}>
                #{t.slug}
              </button>
            ))}
          </div>
        </div>
      </aside>
      <UnsavedGuard dirty={dirty} leavingRef={leaving} confirming={confirming} onStay={() => setConfirming(false)} onDiscard={() => leave(null)} />
    </form>
  )
}
