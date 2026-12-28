import { useMutation } from '@tanstack/react-query'
import { api } from '../../lib/http'
import { toWav } from './wav'

const MAX_BYTES = 25 * 1024 * 1024

export const useTranscribe = () =>
  useMutation({
    mutationFn: async (audio: Blob) => {
      const wav = await toWav(audio)
      if (wav.size > MAX_BYTES) throw new Error('Áudio longo demais: o limite é de uns 13 minutos.')
      const form = new FormData()
      form.append('audio', wav, 'audio.wav')
      return api<{ text: string }>('/transcriptions', 'POST', form)
    },
  })
