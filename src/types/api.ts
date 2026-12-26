/** Entidades como a API devolve. */
export interface Page<T> {
  data: T[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}
export interface Category { id: number; name: string; slug: string; description: string | null }
export interface Tag { id: number; name: string; slug: string }
export interface TagNode { label: string; path: string; tagId: number | null; count: number; total: number; children: TagNode[] }
export type NoteStatus = 'inbox' | 'active' | 'archived'
export interface Note {
  id: number
  title: string
  slug: string
  content: string
  categoryId: number | null
  category: Category | null
  tags: Tag[]
  aliases: string[]
  status: NoteStatus
  isPinned: boolean
  isFavorite: boolean
  source: string
  series: string | null
  seriesPosition: number | null
  metadata: Record<string, unknown> | null
  nextReviewOn: string | null
  reviewCount: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  snippet?: string
}
export interface NoteRef { id: number; title: string }
