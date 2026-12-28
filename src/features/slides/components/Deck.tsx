import { CaretLeftIcon, CaretRightIcon, CornersOutIcon, PrinterIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { parseDeck } from '../parse'
import { Slide } from './Slide'
import type { RenderAttachment } from './Text'
import s from './slides.module.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
import '@fontsource/jetbrains-mono/400.css'

const fit = () => Math.min(window.innerWidth / 1920, window.innerHeight / 1080)

interface Props { content: string; index: number; onIndex: (i: number) => void; onExit: () => void; attachment?: RenderAttachment }

export function Deck({ content, index, onIndex, onExit, attachment }: Props) {
  const slides = useMemo(() => parseDeck(content), [content])
  const [scale, setScale] = useState(fit)
  const last = slides.length - 1
  const current = Math.min(Math.max(index, 0), Math.max(last, 0))

  useEffect(() => {
    const resize = () => setScale(fit())
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useEffect(() => {
    function key(e: KeyboardEvent) {
      // Enter e espaço num botão focado já fazem a ação dele.
      if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return
      const to: Record<string, number> = { ArrowRight: current + 1, PageDown: current + 1, ' ': current + 1, ArrowLeft: current - 1, PageUp: current - 1, Home: 0, End: last }
      const next = to[e.key]
      if (next !== undefined) {
        e.preventDefault()
        onIndex(Math.min(Math.max(next, 0), last))
      } else if (e.key === 'Escape' && !document.fullscreenElement) onExit()
      else if (e.key === 'f' && !e.ctrlKey && !e.metaKey) void document.documentElement.requestFullscreen()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [current, last, onIndex, onExit])

  if (!slides.length) {
    return (
      <main className="page">
        <p>Esta nota ainda não tem slides. Escreva o conteúdo depois da linha do tema.</p>
        <button type="button" className="btn" onClick={onExit}>Voltar para a nota</button>
      </main>
    )
  }

  return (
    <main className={s.deck}>
      <div className={s.stage} style={{ '--scale': scale } as CSSProperties}>
        {slides.map((data, i) => (
          <div key={i} className={s.page} data-current={i === current}>
            <Slide data={data} attachment={attachment} />
          </div>
        ))}
      </div>
      <nav className={s.controls} aria-label="Controles da apresentação">
        <button type="button" className="btn icon" aria-label="Sair da apresentação" title="Sair (Esc)" onClick={onExit}><XIcon size={18} /></button>
        <button type="button" className="btn icon" aria-label="Slide anterior" disabled={current === 0} onClick={() => onIndex(current - 1)}><CaretLeftIcon size={18} /></button>
        <span className="num" aria-live="polite">{current + 1} / {slides.length}</span>
        <button type="button" className="btn icon" aria-label="Próximo slide" disabled={current === last} onClick={() => onIndex(current + 1)}><CaretRightIcon size={18} /></button>
        <button type="button" className="btn icon" aria-label="Tela cheia" title="Tela cheia (F)" onClick={() => void document.documentElement.requestFullscreen()}><CornersOutIcon size={18} /></button>
        <button type="button" className="btn icon" aria-label="Salvar em PDF" title="Salvar em PDF" onClick={() => window.print()}><PrinterIcon size={18} /></button>
      </nav>
    </main>
  )
}
