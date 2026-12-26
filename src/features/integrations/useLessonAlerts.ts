import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { NOTE_KEYS } from '../../lib/query'
import { toast } from '../../lib/toast'
import { useDeliveries } from './api'

/** Avisa quando o webhook entrega uma aula com o app aberto. */
export function useLessonAlerts(open: (noteId: number) => void) {
  const latest = useDeliveries({ limit: 1 }).data
  const client = useQueryClient()
  const seen = useRef<number | null>(null)
  useEffect(() => {
    if (!latest) return
    const delivery = latest.data[0]
    const previous = seen.current
    seen.current = delivery?.id ?? 0
    if (previous === null || !delivery || delivery.id <= previous || !delivery.articleId) return
    for (const queryKey of [...NOTE_KEYS, ['categories'], ['deliveries'], ['plans']]) void client.invalidateQueries({ queryKey })
    const id = delivery.articleId
    toast(`Aula recebida: ${delivery.title}`, { label: 'Abrir', run: () => open(id) })
  }, [latest, client, open])
}
