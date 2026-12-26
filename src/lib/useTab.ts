import { useSearchParams } from 'react-router'

/** Aba guardada na URL (?aba=). */
export function useTab(ids: readonly string[]) {
  const [params] = useSearchParams()
  const tab = params.get('aba')
  return tab && ids.includes(tab) ? tab : ids[0]
}
