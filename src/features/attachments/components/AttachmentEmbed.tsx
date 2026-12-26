import { apiHref } from '../../../lib/http'
import { useAttachmentUrl } from '../api'

/** Anexo citado no texto: imagem aparece na folha; outro arquivo vira link. */
export function AttachmentEmbed({ id, label, image }: { id: number; label: string; image: boolean }) {
  const link = useAttachmentUrl(id)
  if (link.isError) return <span className="muted">[arquivo indisponível: {label || id}]</span>
  if (!link.data) return <span className="muted">Carregando {label || 'arquivo'}…</span>
  const href = apiHref(link.data.url)
  return image ? <img src={href} alt={label} /> : <a href={href} target="_blank" rel="noreferrer">{label}</a>
}
