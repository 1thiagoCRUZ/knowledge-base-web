import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force'
import { useEffect, useMemo, useState } from 'react'
import type { GraphData } from '../api'

export type GNode = GraphData['nodes'][number] & SimulationNodeDatum
export interface GLink { source: GNode; target: GNode }

/** Simulação de forças viva: começa já acomodada e volta a se mexer quando um nó é arrastado. */
export function useSimulation(data: GraphData, compact: boolean) {
  const graph = useMemo(() => {
    const nodes: GNode[] = data.nodes.map((n) => ({ ...n }))
    const links = data.edges.map((e) => ({ ...e }))
    const sim = forceSimulation(nodes)
      .force('link', forceLink<GNode, (typeof links)[number]>(links).id((n) => n.id).distance(compact ? 100 : 110))
      .force('charge', forceManyBody().strength(compact ? -180 : -300))
      .force('collide', forceCollide(compact ? 40 : 55))
      .force('x', forceX(0).strength(0.05))
      .force('y', forceY(0).strength(0.08))
      .stop()
    sim.tick(300)
    return { sim, nodes, links: links as unknown as GLink[] }
  }, [data, compact])

  const [, setFrame] = useState(0)
  useEffect(() => {
    graph.sim.on('tick', () => setFrame((f) => f + 1))
    return () => { graph.sim.on('tick', null).stop() }
  }, [graph])

  return graph
}
