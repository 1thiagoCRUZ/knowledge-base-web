import { CornersOutIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { hueOf } from '../../../lib/format'
import type { GraphData } from '../api'
import s from './graph.module.css'
import { usePanZoom } from './usePanZoom'
import { useSimulation, type GNode } from './useSimulation'

export function GraphView({ data, current, compact = false }: { data: GraphData; current?: number; compact?: boolean }) {
  const { sim, nodes, links } = useSimulation(data, compact)
  const [hover, setHover] = useState<GNode['id'] | null>(null)

  const drag = useCallback((node: GNode, to: { x: number; y: number } | null) => {
    node.fx = to?.x ?? null
    node.fy = to?.y ?? null
    if (to) sim.alphaTarget(0.3).restart()
    else sim.alphaTarget(0)
  }, [sim])
  const { ref, size, view, setView, zoomAt, down, handlers } = usePanZoom(drag)

  /** Enquadra o grafo inteiro na área visível. */
  const fit = useCallback(() => {
    const xs = nodes.map((n) => n.x ?? 0)
    const ys = nodes.map((n) => n.y ?? 0)
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const pad = compact ? 90 : 160
    const k = Math.max(0.15, Math.min(compact ? 1 : 1.6, size.w / (right - left + pad), size.h / (bottom - top + pad)))
    setView({ k, x: size.w / 2 - ((left + right) / 2) * k, y: size.h / 2 - ((top + bottom) / 2) * k })
  }, [nodes, compact, size, setView])

  const fitted = useRef<GNode[] | null>(null)
  useEffect(() => {
    if (!size.w || fitted.current === nodes) return
    fitted.current = nodes
    fit()
  }, [nodes, size, fit])

  const near = new Set<GNode['id']>()
  if (hover !== null) {
    near.add(hover)
    for (const l of links) {
      if (l.source.id === hover) near.add(l.target.id)
      if (l.target.id === hover) near.add(l.source.id)
    }
  }
  const dim = (on: boolean) => (hover !== null && !on ? s.dim : undefined)
  // Como no Obsidian: de longe os títulos somem, só os do nó apontado aparecem.
  const labels = view.k >= 0.6
  const middle = { x: size.w / 2, y: size.h / 2 }

  return (
    <div className={compact ? `${s.wrap} ${s.compact}` : s.wrap}>
      <svg ref={ref} className={s.graph} role="group" aria-label="Grafo de notas ligadas. Role para ampliar, arraste para mover." {...handlers}>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {links.map((l, i) => {
            const on = l.source.id === hover || l.target.id === hover
            return <line key={i} className={on ? s.active : dim(false)} x1={l.source.x} y1={l.source.y} x2={l.target.x} y2={l.target.y} />
          })}
          {nodes.map((n) => (
            <Link key={n.id} to={n.unresolved ? `/notas/nova?titulo=${encodeURIComponent(n.title)}` : `/notas/${n.id}`}
              aria-label={n.unresolved ? `Criar nota ${n.title}` : n.title} className={dim(near.has(n.id))} draggable={false}
              onDragStart={(e) => e.preventDefault()} onPointerDown={(e) => down(e, n)}
              onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(n.id)} onBlur={() => setHover(null)}>
              <circle cx={n.x} cy={n.y} r={6 + Math.min(n.linkCount, 6)} data-hue={hueOf(n.categoryId)}
                className={n.unresolved ? s.ghost : n.id === current ? s.current : undefined} />
              <title>{n.title}</title>
              {(labels || near.has(n.id)) && <text x={n.x} y={(n.y ?? 0) + 24 + Math.min(n.linkCount, 6)}>{n.title.length > 22 && hover !== n.id ? `${n.title.slice(0, 21)}…` : n.title}</text>}
            </Link>
          ))}
        </g>
      </svg>
      <div className={s.controls}>
        <button type="button" className="btn icon" aria-label="Ampliar" onClick={() => zoomAt(middle, 1.3)}><PlusIcon size={15} /></button>
        <button type="button" className="btn icon" aria-label="Reduzir" onClick={() => zoomAt(middle, 1 / 1.3)}><MinusIcon size={15} /></button>
        <button type="button" className="btn icon" aria-label="Enquadrar tudo" onClick={fit}><CornersOutIcon size={15} /></button>
      </div>
    </div>
  )
}
