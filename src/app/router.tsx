import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { Layout } from './layout/Layout'
import { RouteError } from './layout/RouteError'

/** Cada rota vira um arquivo JS separado, baixado só quando é visitada. */
const lazy = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <Layout />,
    HydrateFallback: () => null,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, lazy: lazy(() => import('./routes/home')) },
          { path: 'notas/nova', lazy: lazy(() => import('./routes/new-note')) },
          { path: 'notas/:id', lazy: lazy(() => import('./routes/note')) },
          { path: 'aulas', lazy: lazy(() => import('./routes/lessons')) },
          { path: 'webhooks', lazy: lazy(() => import('./routes/webhooks')) },
          { path: 'planos', lazy: lazy(() => import('./routes/plans')) },
          { path: 'planos/:id', lazy: lazy(() => import('./routes/plan')) },
          { path: 'revisar', lazy: lazy(() => import('./routes/review')) },
          { path: 'cartoes', lazy: lazy(() => import('./routes/cards')) },
          { path: 'grafo', lazy: lazy(() => import('./routes/graph')) },
          { path: 'diario', lazy: lazy(() => import('./routes/daily')) },
          { path: 'foco', lazy: lazy(() => import('./routes/focus')) },
          { path: 'progresso', lazy: lazy(() => import('./routes/progress')) },
          { path: 'busca', lazy: lazy(() => import('./routes/search')) },
          { path: 'arquivos', lazy: lazy(() => import('./routes/files')) },
          { path: 'organizar', lazy: lazy(() => import('./routes/organize')) },
          { path: 'lixeira', lazy: lazy(() => import('./routes/trash')) },
          { path: 'conta', lazy: lazy(() => import('./routes/account')) },
          { path: '*', element: <p className="page">Página não encontrada.</p> },
        ],
      },
    ],
  },
])
