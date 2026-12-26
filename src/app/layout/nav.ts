import { Bot, CalendarDays, ChartColumn, FolderTree, GraduationCap, Layers, Map, Network, Paperclip, Timer, Webhook, House, Trash2 } from 'lucide-react'

export const MAIN = [
  { to: '/', label: 'Páginas', icon: House, hue: 1 },
  { to: '/aulas', label: 'Aulas da IA', icon: Bot, hue: 2 },
  { to: '/flashcards', label: 'Flashcards', icon: Layers, hue: 5 },
  { to: '/planos', label: 'Planos de estudo', icon: Map, hue: 4 },
]
export const TOOLS = [
  { to: '/grafo', label: 'Grafo', icon: Network },
  { to: '/diario', label: 'Diário', icon: CalendarDays },
  { to: '/foco', label: 'Foco (Pomodoro)', icon: Timer },
  { to: '/progresso', label: 'Progresso', icon: ChartColumn },
  { to: '/arquivos', label: 'Arquivos', icon: Paperclip },
  { to: '/organizar', label: 'Categorias e tags', icon: FolderTree },
  { to: '/webhooks', label: 'Webhook n8n', icon: Webhook },
  { to: '/lixeira', label: 'Lixeira', icon: Trash2 },
  { to: '/conta', label: 'Conta e dados', icon: GraduationCap },
]
