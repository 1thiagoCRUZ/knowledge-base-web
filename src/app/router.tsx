import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './layout/Layout'
import { RouteError } from './layout/RouteError'

/** Cada rota vira um arquivo JS separado, baixado só quando é visitada. */
const lazy = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  // Apresentação ocupa a tela toda, sem o menu do caderno.
  { path: 'apresentar/:id', lazy: lazy(() => import('./routes/present')), errorElement: <RouteError />, HydrateFallback: () => null },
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
          { path: 'flashcards', lazy: lazy(() => import('./routes/flashcards')) },
          { path: 'revisar', element: <Navigate to="/flashcards" replace /> },
          { path: 'cartoes', element: <Navigate to="/flashcards?aba=cartoes" replace /> },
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

/**
 * Toda troca de página usa View Transitions (a virada de folha). Digitar na busca
 * ou trocar de aba substitui o histórico e não vira a página.
 */
const navigate = router.navigate.bind(router)
router.navigate = ((to, options) =>
  typeof to === 'number' || to === null ? navigate(to) : navigate(to, { ...options, viewTransition: !options?.replace })) as typeof router.navigate
