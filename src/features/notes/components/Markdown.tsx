import '@fontsource/comic-mono/latin-400.css'
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router'
import { slugify, withWikiLinks } from './wikilinks'
import s from './notes.module.css'

interface Props { content: string; links?: { title: string; note: { id: number } | null }[] }

const textOf = (node: unknown): string =>
  typeof node === 'string' ? node : Array.isArray(node) ? node.map(textOf).join('') : ''

export function Markdown({ content, links = [] }: Props) {
  const byTitle = new Map(links.map((l) => [l.title.toLowerCase(), l.note?.id]))
  return (
    <div className={s.prose}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => (url.startsWith('wiki:') ? url : defaultUrlTransform(url))}
        components={{
          h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
          a: ({ href = '', children }) => {
            if (!href.startsWith('wiki:')) return <a href={href} rel="noreferrer" target="_blank">{children}</a>
            const title = decodeURIComponent(href.slice(5))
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
