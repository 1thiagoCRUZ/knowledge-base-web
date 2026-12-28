import { CaretDownIcon } from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
import { useCategories, useTagTree } from '../../features/taxonomy/api'
import { hueOf } from '../../lib/format'
import type { TagNode } from '../../types/api'
import s from './layout.module.css'

function Item({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation()
  const active = location.pathname + location.search === to
  return <Link to={to} className={s.item} aria-current={active ? 'page' : undefined}>{children}</Link>
}

const Tags = ({ nodes, depth = 0 }: { nodes: TagNode[]; depth?: number }) =>
  nodes.map((t) => (
    <div key={t.path}>
      <Item to={`/?tag=${encodeURIComponent(t.path)}`}>
        <span style={{ paddingLeft: `${depth * 0.9}rem` }} className="grow">#{t.label}</span>
        <span className="small num">{t.total}</span>
      </Item>
      <Tags nodes={t.children} depth={depth + 1} />
    </div>
  ))

export function Collections() {
  const categories = useCategories()
  const tags = useTagTree()
  return (
    <nav aria-label="Coleções" className={s.collections}>
      <details open>
        <summary>Categorias <CaretDownIcon size={15} /></summary>
        {categories.data?.map((c) => (
          <Item key={c.id} to={`/?categoria=${c.id}`}><span className="dot" data-hue={hueOf(c.id)} />{c.name}</Item>
        ))}
      </details>
      <details>
        <summary>Tags <CaretDownIcon size={15} /></summary>
        {tags.data && <Tags nodes={tags.data} />}
      </details>
    </nav>
  )
}
