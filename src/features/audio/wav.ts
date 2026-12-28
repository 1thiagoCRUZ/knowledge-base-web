/** A API só aceita WAV mono, 16 kHz e 16 bits (é o que o Whisper lê). */
export const SAMPLE_RATE = 16_000

export function encodeWav(samples: Float32Array): ArrayBuffer {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const ascii = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  ascii(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  ascii(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((value, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, value)) * (value < 0 ? 0x8000 : 0x7fff), true))
  return view.buffer
}

/** Converte a gravação ou o arquivo escolhido (webm, mp3, m4a, ogg…) para o WAV da API. */
export async function toWav(audio: Blob): Promise<Blob> {
  const context = new AudioContext()
  let decoded: AudioBuffer
  try {
    decoded = await context.decodeAudioData(await audio.arrayBuffer())
  } catch {
    throw new Error('Não consegui ler este áudio. Tente MP3, M4A, OGG ou WAV.')
  } finally {
    void context.close()
  }
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * SAMPLE_RATE), SAMPLE_RATE)
  const source = offline.createBufferSource()
  source.buffer = decoded
  source.connect(offline.destination)
  source.start()
  const rendered = await offline.startRendering()
  return new Blob([encodeWav(rendered.getChannelData(0))], { type: 'audio/wav' })
}
