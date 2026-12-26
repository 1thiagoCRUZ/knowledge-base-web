import { useSearchParams } from 'react-router'

export function Tabs({ tabs, active }: { tabs: Record<string, string>; active: string }) {
  const [, setParams] = useSearchParams()
  return (
    <div className="segmented" role="tablist">
      {Object.entries(tabs).map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={id === active} onClick={() => setParams({ aba: id }, { replace: true })}>
          {label}
        </button>
      ))}
    </div>
  )
}
