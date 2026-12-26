import { shortDate } from '../../lib/format'

/** Cabeçalho "__/__/__" da folha, já preenchido. */
export function PaperDate({ iso, label }: { iso: string; label: string }) {
  const [day, month, year] = shortDate(iso).split('/')
  return (
    <p className="paper-date">
      <span className="sr-only">{label}: </span>
      <span>{day}</span>/<span>{month}</span>/<span>{year}</span>
    </p>
  )
}
