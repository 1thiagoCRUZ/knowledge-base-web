import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import type { GNode } from './useSimulation'

export interface View { x: number; y: number; k: number }
interface Point { x: number; y: number }

const clamp = (k: number) => Math.min(5, Math.max(0.15, k))

/** Zoom no ponto do cursor (roda, pinça), arrastar o fundo e arrastar nós. */
export function usePanZoom(onDrag: (node: GNode, to: Point | null) => void) {
  const [svg, setSvg] = useState<SVGSVGElement | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 })
  const pointers = useRef(new Map<number, Point>())
  const grabbed = useRef<GNode | null>(null)
  const travel = useRef(0)

  const local = useCallback((e: { clientX: number; clientY: number }): Point => {
    const box = svg!.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }, [svg])

  const zoomAt = useCallback((at: Point, factor: number, move: Point = { x: 0, y: 0 }) => {
    setView((v) => {
      const k = clamp(v.k * factor)
      const r = k / v.k
      return { k, x: at.x - (at.x - v.x) * r + move.x, y: at.y - (at.y - v.y) * r + move.y }
    })
  }, [])

  useEffect(() => {
    if (!svg) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry!.contentRect.width, h: entry!.contentRect.height }))
    observer.observe(svg)
    // Precisa ser não passivo para o zoom não rolar (nem ampliar) a página junto.
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      // A pinça do touchpad chega como roda com ctrlKey e deltas pequenos.
      zoomAt(local(e), Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0015)))
    }
    svg.addEventListener('wheel', wheel, { passive: false })
    return () => { observer.disconnect(); svg.removeEventListener('wheel', wheel) }
  }, [svg, local, zoomAt])

  function down(e: PointerEvent, node?: GNode) {
    if (e.button !== 0) return
    e.stopPropagation()
    if (!pointers.current.size) { travel.current = 0; grabbed.current = node ?? null }
    pointers.current.set(e.pointerId, local(e))
  }

  function move(e: PointerEvent) {
    const last = pointers.current.get(e.pointerId)
    if (!last) return
    const now = local(e)
    const dx = now.x - last.x
    const dy = now.y - last.y
    travel.current += Math.hypot(dx, dy)
    // Só captura depois de arrastar de fato, senão o clique no nó se perde.
    if (travel.current < 4) return
    if (!svg!.hasPointerCapture(e.pointerId)) svg!.setPointerCapture(e.pointerId)
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]
    pointers.current.set(e.pointerId, now)
    if (other) {
      const factor = Math.hypot(now.x - other.x, now.y - other.y) / (Math.hypot(last.x - other.x, last.y - other.y) || 1)
      zoomAt({ x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 }, factor, { x: dx / 2, y: dy / 2 })
    } else if (grabbed.current) {
      onDrag(grabbed.current, { x: (now.x - view.x) / view.k, y: (now.y - view.y) / view.k })
    } else {
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
    }
  }

  function up(e: PointerEvent) {
    pointers.current.delete(e.pointerId)
    if (!pointers.current.size && grabbed.current) {
      onDrag(grabbed.current, null)
      grabbed.current = null
    }
  }

  /** Depois de um arraste, o clique que sobra não deve abrir a nota. */
  const click = (e: MouseEvent) => { if (travel.current >= 4) { e.preventDefault(); e.stopPropagation() } travel.current = 0 }

  return { ref: setSvg, size, view, setView, zoomAt, down, handlers: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onClickCapture: click } }
}
