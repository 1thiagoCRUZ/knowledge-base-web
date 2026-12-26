import { Bot, CalendarDays, ChartColumn, FolderTree, GraduationCap, Layers, Map, Network, Paperclip, Repeat, Timer, Webhook, House } from 'lucide-react'

export const MAIN = [
  { to: '/', label: 'Início', icon: House },
  { to: '/aulas', label: 'Aulas da IA', icon: Bot },
  { to: '/planos', label: 'Planos', icon: Map },
  { to: '/revisar', label: 'Revisar', icon: Repeat },
]
export const TOOLS = [
  { to: '/cartoes', label: 'Flashcards', icon: Layers },
  { to: '/grafo', label: 'Grafo', icon: Network },
  { to: '/diario', label: 'Diário', icon: CalendarDays },
  { to: '/foco', label: 'Foco (Pomodoro)', icon: Timer },
  { to: '/progresso', label: 'Progresso', icon: ChartColumn },
  { to: '/arquivos', label: 'Arquivos', icon: Paperclip },
  { to: '/organizar', label: 'Categorias e tags', icon: FolderTree },
  { to: '/webhooks', label: 'Webhook n8n', icon: Webhook },
  { to: '/conta', label: 'Conta e dados', icon: GraduationCap },
]
