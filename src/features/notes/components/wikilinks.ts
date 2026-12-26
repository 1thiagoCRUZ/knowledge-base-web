/** Troca [[Título|texto]] por links `wiki:`, sem mexer em blocos de código. */
export const withWikiLinks = (markdown: string) =>
  markdown
    .split(/(```[\s\S]*?```|`[^`\n]*`)/)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/g, (_, title: string, label?: string) =>
            `[${label ?? title}](wiki:${encodeURIComponent(title.trim()).replace(/\(/g, '%28').replace(/\)/g, '%29')})`),
    )
    .join('')

export const slugify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Títulos de seção (##) para o índice "Nesta aula". */
export const headings = (markdown: string) =>
  markdown.replace(/```[\s\S]*?```/g, '').split('\n').filter((l) => /^##\s+/.test(l))
    .map((l) => l.replace(/^##\s+/, '').replace(/[*_`[\]]/g, '').trim())
