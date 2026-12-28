/** Markdown → slides. `---` separa; `<!-- modelo: x -->` escolhe o desenho; `##` vira cartão. */
export const MODELS = ['capa', 'secao', 'encerramento', 'pergunta', 'checkpoint', 'conteudo', 'cartoes', 'linha', 'fluxo', 'codigo', 'tabela'] as const
export type Model = (typeof MODELS)[number]

export interface Card { title: string; kicker: string; featured: boolean; body: string }
export interface SlideData { model: Model; kicker: string; title: string; intro: string; cards: Card[] }

/** Quebra em linhas que satisfazem `at`, ignorando o que está dentro de blocos de código. */
function split(lines: string[], at: (line: string) => boolean) {
  const parts: { head: string; lines: string[] }[] = [{ head: '', lines: [] }]
  let fence = ''
  for (const line of lines) {
    const mark = /^\s*(```+|~~~+)/.exec(line)?.[1]
    if (mark) fence = !fence ? mark : mark.startsWith(fence) ? '' : fence
    if (!fence && at(line)) parts.push({ head: line, lines: [] })
    else parts.at(-1)!.lines.push(line)
  }
  return parts
}

/** Só vale o tema escrito fora de bloco de código. */
export const isDeck = (content: string) => split(content.split(/\r?\n/), (line) => /^\s*<!--\s*tema:\s*[\w-]+\s*-->/.test(line)).length > 1

/** "Seção" e "Cartões" valem o mesmo que "secao" e "cartoes". */
const plain = (word: string) => word.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function card(head: string, lines: string[]): Card {
  let title = head.slice(3).trim()
  const featured = /\{destaque\}$/.test(title)
  title = title.replace(/\s*\{destaque\}$/, '')
  const [first = '', ...rest] = title.split(' | ')
  return { kicker: rest.length ? first : '', title: rest.length ? rest.join(' | ') : first, featured, body: lines.join('\n').trim() }
}

function slide(source: string[]): SlideData {
  let model: Model = 'conteudo'
  const lines = source.filter((line) => {
    const found = /^\s*<!--\s*(modelo|tema):\s*([^\s>]+)\s*-->\s*$/.exec(line)
    const name = plain(found?.[2] ?? '')
    if (found?.[1] === 'modelo' && (MODELS as readonly string[]).includes(name)) model = name as Model
    return !found
  })
  const [start, ...cards] = split(lines, (line) => line.startsWith('## '))
  const at = start!.lines.findIndex((line) => line.startsWith('# '))
  return {
    model,
    kicker: at > 0 ? start!.lines.slice(0, at).join(' ').trim() : '',
    title: at >= 0 ? start!.lines[at]!.slice(2).trim() : '',
    intro: start!.lines.slice(at + 1).join('\n').trim(),
    cards: cards.map((c) => card(c.head, c.lines)),
  }
}

export const parseDeck = (content: string): SlideData[] =>
  split(content.replace(/\r\n/g, '\n').split('\n'), (line) => line.trim() === '---')
    .filter((part) => part.lines.some((line) => line.trim() && !/^\s*<!--\s*tema:/.test(line)))
    .map((part) => slide(part.lines))
