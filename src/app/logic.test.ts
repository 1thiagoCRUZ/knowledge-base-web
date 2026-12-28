import { isDeck, parseDeck } from '../features/slides/parse'
import { describe, expect, it } from 'vitest'
import { monthDays, shiftMonth } from '../features/daily/calendar'
import { headings, slugify, withWikiLinks } from '../features/notes/components/wikilinks'
import { clock, nextPhase } from '../features/pomodoro/phases'
import { excerpt } from '../lib/format'
import { query } from '../lib/http'

describe('markdown', () => {
  it('transforma wikilinks, menos dentro de código', () => {
    expect(withWikiLinks('ver [[Nota A|isto]] e `[[x]]`')).toBe('ver [isto](wiki:Nota%20A) e `[[x]]`')
  })
  it('lista as seções e gera âncoras', () => {
    expect(headings('# T\n## Índices B-tree\n```\n## não\n```')).toEqual(['Índices B-tree'])
    expect(slugify('Índices B-tree')).toBe('indices-b-tree')
  })
  it('resume sem marcação', () => {
    expect(excerpt('# Título\n\n**Oi** [[Nota|você]]')).toBe('Oi você')
  })
})

describe('pomodoro', () => {
  it('dá pausa longa a cada N focos', () => {
    expect(nextPhase('focus', 3, 4)).toBe('short_break')
    expect(nextPhase('focus', 4, 4)).toBe('long_break')
    expect(nextPhase('long_break', 4, 4)).toBe('focus')
    expect(clock(1499)).toBe('24:59')
  })
})

describe('datas e URL', () => {
  it('monta o mês e vira o ano', () => {
    expect(monthDays('2026-12').filter(Boolean)).toHaveLength(31)
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })
  it('ignora filtros vazios', () => {
    expect(query({ a: '', b: undefined, c: false, d: 2 })).toBe('?c=false&d=2')
  })
})

describe('slides', () => {
  it('separa por --- e cartões por ##, sem cortar dentro de código', () => {
    const [a, b, ...rest] = parseDeck(['<!-- tema: ondas -->', '<!-- modelo: capa -->', 'Aula 1', '# Título', '---', '# Código', '## HOJE | HTML {destaque}', '```', '---', '## não é cartão', '```'].join('\n'))
    expect(rest).toHaveLength(0)
    expect(a).toMatchObject({ model: 'capa', kicker: 'Aula 1', title: 'Título' })
    expect(b!.cards).toEqual([{ kicker: 'HOJE', title: 'HTML', featured: true, body: '```\n---\n## não é cartão\n```' }])
  })
})

describe('slides com entrada torta', () => {
  it('aceita modelo com acento e ignora o tema citado em código', () => {
    expect(parseDeck('<!-- modelo: Seção -->\n# A')[0]!.model).toBe('secao')
    expect(isDeck('<!-- tema: ondas -->\n# A')).toBe(true)
    expect(isDeck('```\n<!-- tema: ondas -->\n```')).toBe(false)
    expect(parseDeck('<!-- tema: ondas -->\n')).toHaveLength(0)
  })
})
