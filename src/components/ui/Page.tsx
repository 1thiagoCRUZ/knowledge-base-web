import { useEffect, type ReactNode } from 'react'

interface Props { title: string; hint?: ReactNode; actions?: ReactNode; narrow?: boolean; children: ReactNode }

export function Page({ title, hint, actions, narrow, children }: Props) {
  useEffect(() => {
    document.title = `${title} · Estudos`
  }, [title])
  return (
    <div className={narrow ? 'page page-narrow' : 'page'}>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {hint && <p className="muted">{hint}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </header>
      {children}
    </div>
  )
}
