import { useRouteError } from 'react-router'

export function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="page page-narrow">
      <div className="error-box" role="alert">
        <p>Essa tela falhou ao abrir. Se o app foi atualizado, recarregar resolve.</p>
        <button type="button" className="btn" onClick={() => location.reload()}>Recarregar</button>
      </div>
    </div>
  )
}
