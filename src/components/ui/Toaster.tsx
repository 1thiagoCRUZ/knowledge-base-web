import { useSyncExternalStore } from 'react'
import { dismissToast, toastStore } from '../../lib/toast'

export function Toaster() {
  const item = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  return (
    <div className="toaster" aria-live="polite">
      {item && (
        <div className="toast" key={item.id}>
          <span>{item.text}</span>
          {item.action && (
            <button type="button" onClick={() => { item.action?.run(); dismissToast() }}>
              {item.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
