import { RobotIcon, CalendarDotsIcon, ChartBarIcon, TagIcon, UserCircleIcon, CardsIcon, MapTrifoldIcon, GraphIcon, PaperclipIcon, TimerIcon, WebhooksLogoIcon, NotebookIcon, TrashIcon } from '@phosphor-icons/react'

export const MAIN = [
  { to: '/', label: 'Páginas', icon: NotebookIcon, hue: 1 },
  { to: '/aulas', label: 'Aulas da IA', icon: RobotIcon, hue: 2 },
  { to: '/flashcards', label: 'Flashcards', icon: CardsIcon, hue: 5 },
  { to: '/planos', label: 'Planos de estudo', icon: MapTrifoldIcon, hue: 4 },
]
export const TOOLS = [
  { to: '/grafo', label: 'Grafo', icon: GraphIcon },
  { to: '/diario', label: 'Diário', icon: CalendarDotsIcon },
  { to: '/foco', label: 'Foco (Pomodoro)', icon: TimerIcon },
  { to: '/progresso', label: 'Progresso', icon: ChartBarIcon },
  { to: '/arquivos', label: 'Arquivos', icon: PaperclipIcon },
  { to: '/organizar', label: 'Categorias e tags', icon: TagIcon },
  { to: '/webhooks', label: 'Webhook n8n', icon: WebhooksLogoIcon },
  { to: '/lixeira', label: 'Lixeira', icon: TrashIcon },
  { to: '/conta', label: 'Conta e dados', icon: UserCircleIcon },
]
