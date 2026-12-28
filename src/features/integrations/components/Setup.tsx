import { CopyIcon } from '@phosphor-icons/react'
import { toast } from '../../../lib/toast'
import s from './integrations.module.css'

const PUBLIC_URL = import.meta.env.VITE_API_PUBLIC_URL ?? 'http://localhost:3000'
const ENDPOINT = `${PUBLIC_URL}/integrations/n8n/lessons`
const EXAMPLE = {
  externalId: 'sql-joins-01',
  title: 'Entendendo JOINs no SQL',
  content: '# Introdução\n\nAula em **Markdown**.',
  category: 'Banco de Dados',
  tags: ['sql'],
  series: 'SQL do zero',
  seriesPosition: 1,
}
const CURL = `curl -X POST ${ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: $N8N_API_KEY" \\
  -d '${JSON.stringify(EXAMPLE)}'`

export function Setup() {
  const copy = (text: string) => void navigator.clipboard.writeText(text).then(() => toast('Copiado'))
  return (
    <div className="stack">
      <div className="panel spread">
        <div className="grow"><strong>Endpoint das aulas</strong><p className={s.url}>POST {ENDPOINT}</p></div>
        <button type="button" className="btn" onClick={() => copy(ENDPOINT)}><CopyIcon size={15} /> Copiar</button>
      </div>
      <div className="panel stack">
        <p>A chave vai no header <code>x-api-key</code>. É o valor de <code>N8N_API_KEY</code> no <code>.env</code> da API; ela não passa pelo navegador.</p>
        <p className="muted">Enviar o mesmo <code>externalId</code> atualiza a aula enquanto ela está na caixa de entrada. Depois de aprovada, não é sobrescrita.</p>
        <pre className={s.code}>{CURL}</pre>
        <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={() => copy(CURL)}><CopyIcon size={15} /> Copiar exemplo</button>
      </div>
    </div>
  )
}
