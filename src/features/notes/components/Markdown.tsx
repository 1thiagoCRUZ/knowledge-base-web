import '@fontsource/comic-mono/latin-400.css'
import type { ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router'
import { remarkNoComments } from '../../../lib/remarkNoComments'
import { slugify, withWikiLinks } from './wikilinks'
import s from './notes.module.css'

interface Props {
  content: string
  links?: { title: string; note: { id: number } | null }[]
  /** Na pré-visualização do editor, wikilinks não navegam (tiraria você do texto). */
  preview?: boolean
  /** Como mostrar `attachment:12`; quem combina notas e anexos é a rota. */
  attachment?: (id: number, label: string, image: boolean) => ReactNode
}

const textOf = (node: unknown): string =>
  typeof node === 'string' ? node : Array.isArray(node) ? node.map(textOf).join('') : ''

export function Markdown({ content, links = [], preview, attachment }: Props) {
  const byTitle = new Map(links.map((l) => [l.title.toLowerCase(), l.note?.id]))
  return (
    <div className={s.prose}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkNoComments]}
        urlTransform={(url) => (url.startsWith('wiki:') || /^attachment:\d+$/.test(url) ? url : defaultUrlTransform(url))}
        components={{
          h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
          img: ({ src = '', alt = '' }) => {
            const file = String(src)
            if (!file.startsWith('attachment:')) return <img src={file} alt={alt} />
            return attachment?.(Number(file.slice(11)), alt, true)
          },
          a: ({ href = '', children }) => {
            if (href.startsWith('attachment:')) return attachment?.(Number(href.slice(11)), textOf(children), false)
            if (!href.startsWith('wiki:')) return <a href={href} rel="noreferrer" target="_blank">{children}</a>
            const title = decodeURIComponent(href.slice(5))
            if (preview) return <a title={`Ligação para "${title}"`}>{children}</a>
            const id = byTitle.get(title.toLowerCase())
            return id ? (
              <Link to={`/notas/${id}`}>{children}</Link>
            ) : (
              <Link className={s.missing} title="Nota ainda não existe. Clique para criar." to={`/notas/nova?titulo=${encodeURIComponent(title)}`}>{children}</Link>
            )
          },
        }}
      >
        {withWikiLinks(content)}
      </ReactMarkdown>
    </div>
  )
}
