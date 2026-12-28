import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Page } from '../../../components/ui/Page'
import { Loaded } from '../../../components/ui/State'
import { hueOf } from '../../../lib/format'
import { useCategories, useDeleteCategory, useDeleteTag, useSaveCategory, useSaveTag, useTags } from '../api'

interface Item { id: number; name: string; slug: string }
interface ListProps {
  title: string
  placeholder: string
  items: Item[]
  hue?: boolean
  save: (input: { id?: number; name: string }, done: () => void) => void
  remove: (id: number) => void
}

function EditableList({ title, placeholder, items, hue, save, remove }: ListProps) {
  const [editing, setEditing] = useState<number | undefined>()
  const [name, setName] = useState('')
  const reset = () => { setEditing(undefined); setName('') }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (name.trim()) save({ id: editing, name: name.trim() }, reset)
  }
  return (
    <section className="stack">
      <h2>{title}</h2>
      <form className="row" onSubmit={submit}>
        <input className="input grow" aria-label={placeholder} placeholder={placeholder} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn primary" type="submit">{editing ? 'Renomear' : 'Criar'}</button>
        {editing && <button className="btn" type="button" onClick={reset}>Cancelar</button>}
      </form>
      <ul className="list">
        {items.map((item) => (
          <li key={item.id} className="row">
            {hue && <span className="dot" data-hue={hueOf(item.id)} />}
            <span className="grow">{item.name} <span className="muted small">{item.slug}</span></span>
            <button type="button" className="btn icon" aria-label={`Renomear ${item.name}`} onClick={() => { setEditing(item.id); setName(item.name) }}><PencilSimpleIcon size={15} /></button>
            <ConfirmButton className="btn icon" title={`Excluir ${item.name}`} label={<TrashIcon size={15} />} question={`Excluir "${item.name}"? As notas continuam, só perdem essa marcação.`} confirm="Excluir" onConfirm={() => remove(item.id)} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Organize() {
  const categories = useCategories()
  const tags = useTags()
  const saveCategory = useSaveCategory()
  const deleteCategory = useDeleteCategory()
  const saveTag = useSaveTag()
  const deleteTag = useDeleteTag()
  return (
    <Page title="Organizar" hint="Use barra no nome da tag para criar hierarquia: estudo/sql.">
      <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(22rem, 100%), 1fr))' }}>
        <Loaded query={categories}>
          {(items) => <EditableList title="Categorias" placeholder="Nova categoria" hue items={items}
            save={(input, done) => saveCategory.mutate(input, { onSuccess: done })} remove={(id) => deleteCategory.mutate(id)} />}
        </Loaded>
        <Loaded query={tags}>
          {(items) => <EditableList title="Tags" placeholder="Nova tag" items={items}
            save={(input, done) => saveTag.mutate(input, { onSuccess: done })} remove={(id) => deleteTag.mutate(id)} />}
        </Loaded>
      </div>
    </Page>
  )
}
