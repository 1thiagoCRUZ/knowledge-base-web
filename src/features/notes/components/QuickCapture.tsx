import { useState, type FormEvent } from 'react'
import { toast } from '../../../lib/toast'
import { useCapture } from '../api'

export function QuickCapture() {
  const [text, setText] = useState('')
  const capture = useCapture()
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    capture.mutate(text, { onSuccess: () => { setText(''); toast('Guardada na caixa de entrada') } })
  }
  return (
    <form className="row" onSubmit={submit}>
      <label className="sr-only" htmlFor="capture">Captura rápida</label>
      <input id="capture" className="input grow" placeholder="Anote uma ideia e organize depois…" value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="btn" disabled={capture.isPending}>Guardar</button>
    </form>
  )
}
