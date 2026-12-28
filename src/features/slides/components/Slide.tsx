import type { CSSProperties } from 'react'
import type { Model, SlideData } from '../parse'
import { theme } from '../temas/ondas/tema'
import { FitBox } from './FitBox'
import { Inline, Text, type RenderAttachment } from './Text'
import s from './slides.module.css'

/** Onda grande nos slides de título, nenhuma nas paradas, rodapé no resto. */
const WAVE: Partial<Record<Model, 'big' | 'none'>> = { capa: 'big', secao: 'big', encerramento: 'big', pergunta: 'none', checkpoint: 'none' }

/** Cartões por linha; o que passar desce. A linha do tempo aguenta mais por serem textos curtos. */
function columns(model: Model, count: number) {
  const max = model === 'linha' ? 6 : 4
  return count <= max ? count : Math.min(max, Math.ceil(count / 2))
}

export function Slide({ data, attachment }: { data: SlideData; attachment?: RenderAttachment }) {
  const wave = WAVE[data.model] ?? 'footer'
  const titleOnly = wave !== 'footer'
  const logo = data.model === 'checkpoint' ? theme.logoBoxed : theme.logo
  return (
    <section className={s.slide} data-model={data.model} data-kind={titleOnly ? 'title' : 'body'}>
      {wave !== 'none' && <img className={wave === 'big' ? s.bigWave : s.footerWave} src={wave === 'big' ? theme.big : theme.footer} alt="" />}
      {logo && <img className={s.logo} src={logo} alt="" />}
      <FitBox>
        {data.kicker && <p className={s.kicker}>{data.kicker}</p>}
        {data.title && <h1><Inline>{data.title}</Inline></h1>}
        {data.intro && <div className={s.intro}><Text attachment={attachment}>{data.intro}</Text></div>}
        {data.cards.length > 0 && (
          <div className={s.cards} style={{ '--columns': columns(data.model, data.cards.length) } as CSSProperties}>
            {data.cards.map((card, i) => (
              <div key={i} className={s.card} data-featured={card.featured}>
                {card.kicker && <p className={s.cardKicker} data-number={/^\d+$/.test(card.kicker)}>{card.kicker}</p>}
                <h2><Inline>{card.title}</Inline></h2>
                <Text attachment={attachment}>{card.body}</Text>
              </div>
            ))}
          </div>
        )}
      </FitBox>
    </section>
  )
}
