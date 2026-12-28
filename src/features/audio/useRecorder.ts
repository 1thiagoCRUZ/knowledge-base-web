import { useEffect, useRef, useState } from 'react'
import { toast } from '../../lib/toast'

/** Para sozinho antes de passar do tamanho que a API aceita. */
const MAX_SECONDS = 12 * 60

/** Grava o microfone. A transcrição não acontece aqui: o áudio vai para a API. */
export function useRecorder(onAudio: (audio: Blob) => void) {
  const [seconds, setSeconds] = useState<number | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const keep = useRef(true)

  function stop(save = true) {
    keep.current = save
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  async function start() {
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      toast('Não consegui usar o microfone. Libere o acesso para este site.')
      return
    }
    const chunks: Blob[] = []
    const media = new MediaRecorder(stream)
    keep.current = true
    media.ondataavailable = (e) => chunks.push(e.data)
    media.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      setSeconds(null)
      if (keep.current) onAudio(new Blob(chunks, { type: media.mimeType }))
    }
    media.start()
    recorder.current = media
    setSeconds(0)
  }

  const recording = seconds !== null
  useEffect(() => {
    if (!recording) return
    const started = Date.now()
    const id = setInterval(() => {
      const elapsed = Math.round((Date.now() - started) / 1000)
      setSeconds(elapsed)
      if (elapsed >= MAX_SECONDS) recorder.current?.stop()
    }, 500)
    return () => clearInterval(id)
  }, [recording])

  // Saiu da página gravando: desliga o microfone e joga fora.
  useEffect(() => () => {
    keep.current = false
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }, [])

  return { seconds, start, stop }
}
