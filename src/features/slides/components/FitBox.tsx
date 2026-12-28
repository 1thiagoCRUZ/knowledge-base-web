import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import s from './slides.module.css'

/** Abaixo disso o texto fica ilegível numa sala: melhor avisar para dividir o slide. */
const SMALLEST = 0.6

/** Encolhe o conteúdo até caber na área do slide. */
export function FitBox({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState(false)

  useLayoutEffect(() => {
    const outer = box.current!
    const content = inner.current!
    const fits = () => content.getBoundingClientRect().height <= outer.getBoundingClientRect().height + 1
    function fit() {
      let size = 1
      content.style.setProperty('--fit', '1')
      while (!fits() && size > SMALLEST) {
        size = Math.max(SMALLEST, size - 0.04)
        content.style.setProperty('--fit', String(size))
      }
      setOverflow(!fits())
    }
    fit()
    // Fontes e imagens chegam depois e mudam a altura.
    const observer = new ResizeObserver(() => requestAnimationFrame(fit))
    observer.observe(content)
    void document.fonts.ready.then(fit)
    return () => observer.disconnect()
  }, [children])

  return (
    <>
      <div ref={box} className={s.body}>
        <div ref={inner} className={s.fit} style={{ '--fit': 1 } as CSSProperties}>{children}</div>
      </div>
      {overflow && <p className={s.warning} role="status">Não coube: divida este slide com ---</p>}
    </>
  )
}
