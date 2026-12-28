import { MicrophoneIcon, StopIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranscribe } from '../api'
import { useRecorder } from '../useRecorder'
import s from './audio.module.css'

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** Grava ou recebe um áudio, mostra o texto para revisar e só então guarda. */
export function AudioNote({ onSave, saving }: { onSave: (text: string, done: () => void) => void; saving: boolean }) {
  const [draft, setDraft] = useState<string | null>(null)
  const transcribe = useTranscribe()

  function send(audio: Blob) {
    transcribe.mutate(audio, {
      // Uma gravação nova se junta ao texto que ainda não foi guardado.
      onSuccess: ({ text }) => setDraft((old) => [old, text || '(não ouvi nada)'].filter(Boolean).join(' ')),
    })
  }
  const recorder = useRecorder(send)

  return (
    <section className={s.audio} aria-label="Nota por áudio">
      <div className="row">
        {recorder.seconds === null ? (
          <>
            <button type="button" className="btn" disabled={transcribe.isPending} onClick={() => void recorder.start()}><MicrophoneIcon size={15} /> Gravar</button>
            <label className="btn">
              <UploadSimpleIcon size={15} /> Enviar áudio
              <input type="file" accept="audio/*" className="sr-only" disabled={transcribe.isPending}
                onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) send(file) }} />
            </label>
          </>
        ) : (
          <>
            <button type="button" className="btn primary" onClick={() => recorder.stop()}><StopIcon size={14} /> Parar e transcrever</button>
            <button type="button" className="btn" onClick={() => recorder.stop(false)}>Cancelar</button>
            <span className={s.recording}>Gravando {clock(recorder.seconds)}</span>
          </>
        )}
        {transcribe.isPending && <span className="small muted" role="status">Transcrevendo… Na primeira vez a API baixa o modelo e demora bem mais.</span>}
      </div>
      {draft !== null && (
        <form className={s.review} onSubmit={(e) => { e.preventDefault(); if (draft.trim()) onSave(draft.trim(), () => setDraft(null)) }}>
          <label className="small muted" htmlFor="audio-text">Confira o texto antes de guardar</label>
          <textarea id="audio-text" className="input" rows={5} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="row">
            <button type="submit" className="btn primary" disabled={saving || !draft.trim()}>Guardar na entrada</button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Descartar</button>
          </div>
        </form>
      )}
    </section>
  )
}
