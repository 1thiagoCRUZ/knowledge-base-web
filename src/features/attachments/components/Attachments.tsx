import { CodeIcon, DownloadSimpleIcon, ArrowSquareOutIcon, LinkSimpleIcon, TrashIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ConfirmButton } from '../../../components/ui/Confirm'
import { Loaded } from '../../../components/ui/State'
import { dateTime, fileSize } from '../../../lib/format'
import { apiHref, download } from '../../../lib/http'
import { toast } from '../../../lib/toast'
import { createLink, useAttachments, useDeleteAttachment, useUpload, type Attachment } from '../api'
import s from './attachments.module.css'

async function open(a: Attachment) {
  const tab = window.open('', '_blank')
  const { url } = await createLink(a.id)
  if (tab) tab.location.href = apiHref(url)
}
async function copyLink(a: Attachment) {
  const { url, expiresAt } = await createLink(a.id)
  await navigator.clipboard.writeText(new URL(apiHref(url), location.origin).href)
  toast(`Link de ${a.originalName} copiado, vale até ${dateTime(expiresAt)}`)
}

async function copyMarkdown(a: Attachment) {
  const bang = a.mimeType.startsWith('image/') ? '!' : ''
  await navigator.clipboard.writeText(`${bang}[${a.originalName}](attachment:${a.id})`)
  toast('Copiado. Cole no texto da nota.')
}

export function Attachments({ articleId }: { articleId?: number }) {
  const files = useAttachments(articleId)
  const upload = useUpload(articleId)
  const remove = useDeleteAttachment()
  const report = (e: Error) => toast(e.message)
  return (
    <div className="stack">
      <label className="btn">
        <UploadSimpleIcon size={15} /> {upload.isPending ? 'Enviando…' : 'Enviar arquivo'}
        <input type="file" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f); e.target.value = '' }} />
      </label>
      <Loaded query={files} lines={1}>
        {({ data }) => (
          <ul className={s.files}>
            {data.length === 0 && <li className="muted small">Nenhum arquivo.</li>}
            {data.map((a) => (
              <li key={a.id}>
                <span className={s.name}>{a.originalName} <span className="muted small num">{fileSize(a.sizeBytes)}</span></span>
                {!articleId && a.articleId && <Link className="small" to={`/notas/${a.articleId}`}>nota</Link>}
                <button type="button" className="btn icon" aria-label={`Abrir ${a.originalName}`} onClick={() => void open(a).catch(report)}><ArrowSquareOutIcon size={15} /></button>
                <button type="button" className="btn icon" aria-label={`Baixar ${a.originalName}`} onClick={() => void download(`/attachments/${a.id}/file`, a.originalName).catch(report)}><DownloadSimpleIcon size={15} /></button>
                <button type="button" className="btn icon" aria-label={`Copiar link temporário de ${a.originalName}`} onClick={() => void copyLink(a).catch(report)}><LinkSimpleIcon size={15} /></button>
                <button type="button" className="btn icon" aria-label={`Copiar código para o texto: ${a.originalName}`} title="Copiar para usar no texto" onClick={() => void copyMarkdown(a).catch(report)}><CodeIcon size={15} /></button>
                <ConfirmButton className="btn icon" title={`Excluir ${a.originalName}`} label={<TrashIcon size={15} />} question={`Excluir o arquivo "${a.originalName}"? Não dá para desfazer.`} confirm="Excluir" onConfirm={() => remove.mutate(a.id)} />
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </div>
  )
}
