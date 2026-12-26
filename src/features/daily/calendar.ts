const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Dias do mês 'YYYY-MM', com vazios antes para alinhar no domingo. */
export function monthDays(month: string): (string | null)[] {
  const [year, m] = month.split('-').map(Number)
  const first = new Date(year, m - 1, 1).getDay()
  const count = new Date(year, m, 0).getDate()
  return [...Array<null>(first).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`)]
}

export function shiftMonth(month: string, by: number) {
  const [year, m] = month.split('-').map(Number)
  return isoDate(new Date(year, m - 1 + by, 1)).slice(0, 7)
}
