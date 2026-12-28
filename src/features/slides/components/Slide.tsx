import { Children, isValidElement, type CSSProperties, type ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { highlightHtml } from '../highlight'
import type { Model, SlideData } from '../parse'
import { theme } from '../temas/ondas/tema'
import s from './slides.module.css'

export type RenderAttachment = (id: number, label: string, image: boolean) => ReactNode

/** Onda grande nos slides de título, nenhuma nas paradas, rodapé no resto. */
const WAVE: Partial<Record<Model, 'big' | 'none'>> = { capa: 'big', secao: 'big', encerramento: 'big', pergunta: 'none', checkpoint: 'none' }

function Code({ children }: { children?: ReactNode }) {
  const child = Children.toArray(children)[0]
  if (!isValidElement<{ className?: string; children?: string }>(child)) return <pre>{children}</pre>
  const code = String(child.props.children ?? '').replace(/\n$/, '')
  const tokens = child.props.className === 'language-html' ? highlightHtml(code) : [{ text: code }]
  return <pre><code>{tokens.map((t, i) => <span key={i} data-token={'kind' in t ? t.kind : undefined}>{t.text}</span>)}</code></pre>
}

function Text({ children, attachment }: { children: string; attachment?: RenderAttachment }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      urlTransform={(url) => (/^attachment:\d+$/.test(url) ? url : defaultUrlTransform(url))}
      components={{
        pre: Code,
        img: ({ src = '', alt = '' }) => {
          const file = String(src)
          return file.startsWith('attachment:') ? attachment?.(Number(file.slice(11)), alt, true) : <img src={file} alt={alt} />
        },
      }}
    >
      {children}
    </ReactMarkdown>
  )
}

export function Slide({ data, attachment }: { data: SlideData; attachment?: RenderAttachment }) {
  const wave = WAVE[data.model] ?? 'footer'
  const titleOnly = wave !== 'footer'
  const logo = data.model === 'checkpoint' ? theme.logoBoxed : theme.logo
  return (
    <section className={s.slide} data-model={data.model} data-kind={titleOnly ? 'title' : 'body'}>
      {wave !== 'none' && <img className={wave === 'big' ? s.bigWave : s.footerWave} src={wave === 'big' ? theme.big : theme.footer} alt="" />}
      {logo && <img className={s.logo} src={logo} alt="" />}
      <div className={s.body}>
        {data.kicker && <p className={s.kicker}>{data.kicker}</p>}
        {data.title && <h1>{data.title}</h1>}
        {data.intro && <div className={s.intro}><Text attachment={attachment}>{data.intro}</Text></div>}
        {data.cards.length > 0 && (
          <div className={s.cards} style={{ '--columns': data.cards.length } as CSSProperties}>
            {data.cards.map((card, i) => (
              <div key={i} className={s.card} data-featured={card.featured}>
                {card.kicker && <p className={s.cardKicker} data-number={/^\d+$/.test(card.kicker)}>{card.kicker}</p>}
                <h2>{card.title}</h2>
                <Text attachment={attachment}>{card.body}</Text>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
