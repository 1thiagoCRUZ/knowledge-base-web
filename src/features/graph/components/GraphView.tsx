import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { hueOf } from '../../../lib/format'
import type { GraphData } from '../api'
import s from './graph.module.css'

type GNode = GraphData['nodes'][number] & SimulationNodeDatum

/** Layout calculado uma vez, sem animação. */
function layout(data: GraphData, compact: boolean) {
  const nodes: GNode[] = data.nodes.map((n) => ({ ...n }))
  const links = data.edges.map((e) => ({ ...e }))
  forceSimulation(nodes)
    .force('link', forceLink<GNode, (typeof links)[number]>(links).id((n) => n.id).distance(compact ? 100 : 110))
    .force('charge', forceManyBody().strength(compact ? -180 : -300))
    .force('collide', forceCollide(55))
    .force('x', forceX(0).strength(0.05))
    .force('y', forceY(0).strength(0.09))
    .stop()
    .tick(300)
  return { nodes, links: links as unknown as { source: GNode; target: GNode }[] }
}

export function GraphView({ data, current, compact = false }: { data: GraphData; current?: number; compact?: boolean }) {
  const { nodes, links } = useMemo(() => layout(data, compact), [data, compact])
  const [zoom, setZoom] = useState(1)
  const pad = compact ? 50 : 100
  const xs = nodes.map((n) => n.x ?? 0)
  const ys = nodes.map((n) => n.y ?? 0)
  const width = Math.max(Math.max(...xs) - Math.min(...xs) + pad * 2, compact ? 260 : 600)
  const height = Math.max(Math.max(...ys) - Math.min(...ys) + pad * 2, compact ? 200 : 380)
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const labels = nodes.length <= 60 || zoom >= 2

  return (
    <div className={s.wrap}>
      {!compact && (
        <label className="row small muted">Zoom
          <input type="range" min={1} max={4} step={0.25} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
      )}
      <div className={s.scroll}>
        <svg className={s.graph} style={{ width: `${zoom * 100}%` }} viewBox={`${cx - width / 2} ${cy - height / 2} ${width} ${height}`} role="group" aria-label="Grafo de notas ligadas">
          {links.map((l, i) => <line key={i} x1={l.source.x} y1={l.source.y} x2={l.target.x} y2={l.target.y} />)}
          {nodes.map((n) => (
            <Link key={n.id} to={n.unresolved ? `/notas/nova?titulo=${encodeURIComponent(n.title)}` : `/notas/${n.id}`}
              aria-label={n.unresolved ? `Criar nota ${n.title}` : n.title}>
              <circle cx={n.x} cy={n.y} r={6 + Math.min(n.linkCount, 6)} data-hue={hueOf(n.categoryId)}
                className={n.unresolved ? s.ghost : n.id === current ? s.current : undefined} />
              <title>{n.title}</title>
              {labels && <text x={n.x} y={(n.y ?? 0) + 24 + Math.min(n.linkCount, 6)}>{n.title.length > 18 ? `${n.title.slice(0, 17)}…` : n.title}</text>}
            </Link>
          ))}
        </svg>
      </div>
    </div>
  )
}
