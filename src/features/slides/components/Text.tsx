import { Children, isValidElement, type ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { remarkNoComments } from '../../../lib/remarkNoComments'
import { highlightHtml } from '../highlight'

export type RenderAttachment = (id: number, label: string, image: boolean) => ReactNode

function Code({ children }: { children?: ReactNode }) {
  const child = Children.toArray(children)[0]
  if (!isValidElement<{ className?: string; children?: string }>(child)) return <pre>{children}</pre>
  const code = String(child.props.children ?? '').replace(/\n$/, '')
  const tokens = child.props.className === 'language-html' ? highlightHtml(code) : [{ text: code }]
  return <pre><code>{tokens.map((t, i) => <span key={i} data-token={'kind' in t ? t.kind : undefined}>{t.text}</span>)}</code></pre>
}

const transform = (url: string) => (/^(attachment:\d+$|wiki:)/.test(url) ? url : defaultUrlTransform(url))
const plugins = [remarkGfm, remarkNoComments]

export function Text({ children, attachment }: { children: string; attachment?: RenderAttachment }) {
  const components: Components = {
    pre: Code,
    // No slide a ligação entre notas é só texto; link de fora abre em outra aba.
    a: ({ href = '', children }) => {
      if (href.startsWith('wiki:')) return <>{children}</>
      if (href.startsWith('attachment:')) return attachment?.(Number(href.slice(11)), String(children), false)
      return <a href={href} target="_blank" rel="noreferrer">{children}</a>
    },
    img: ({ src = '', alt = '' }) => {
      const file = String(src)
      return file.startsWith('attachment:') ? attachment?.(Number(file.slice(11)), alt, true) : <img src={file} alt={alt} />
    },
  }
  return <ReactMarkdown remarkPlugins={plugins} urlTransform={transform} components={components}>{children}</ReactMarkdown>
}

/** Título: só negrito, itálico e código. "1. Você" e "- x" continuam sendo texto, não lista. */
export function Inline({ children }: { children: string }) {
  const text = children.replace(/^(\d+)([.)]\s)/, '$1\\$2').replace(/^([-+*>#]\s)/, '\\$1')
  return (
    <ReactMarkdown remarkPlugins={plugins} urlTransform={transform} allowedElements={['strong', 'em', 'code', 'del']} unwrapDisallowed>
      {text}
    </ReactMarkdown>
  )
}
