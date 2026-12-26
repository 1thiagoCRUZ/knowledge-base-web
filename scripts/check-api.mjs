// Rota que existe na API e não é chamada em nenhum lugar do front.
// Uso: com a API rodando, `npm run check:api`.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const url = process.env.API_URL ?? 'http://localhost:3000'
/** Rotas sem tela de propósito, com o motivo. */
const IGNORED = {
  'POST /integrations/n8n/lessons': 'chamada pelo n8n, não pelo navegador (documentada em /webhooks)',
  'GET /health/live': 'sonda de infraestrutura',
  'GET /integrations/n8n/roadmaps/pending': 'chamada pelo n8n',
  'POST /integrations/n8n/roadmaps/{}': 'chamada pelo n8n',
  'GET /integrations/n8n/lessons/next': 'chamada pelo n8n',
  'GET /files/{}': 'aberta pela URL assinada que a API devolve',
  'GET /articles/slug/{}': 'o front navega por id',
  'GET /categories/slug/{}': 'o front usa a lista de categorias',
  'GET /categories/{}': 'o front usa a lista de categorias',
  'GET /tags/{}': 'o front usa a lista de tags',
  'GET /attachments/{}': 'o front usa a lista de anexos',
}

const files = (dir) => readdirSync(dir).flatMap((n) => {
  const path = join(dir, n)
  return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(n) && !n.includes('.test.') ? [path] : []
})
const source = files('src').map((f) => readFileSync(f, 'utf8')).join('\n')

// Toda chamada: api<T>('rota', 'MÉTODO') ou download('rota').
const used = new Set()
const call = /(?:\bapi(?:<[^()]*?>)?|\bdownload|\bsend)\(\s*(?:id\s*\?\s*)?(['`])(\/(?:\$\{[^}]*\}|(?!\1).)*)\1(?:\s*,\s*'(GET|POST|PATCH|PUT|DELETE)')?/g
const second = /\?\s*api<[^()]*?>\(`[^`]*`[^)]*\)\s*:\s*api<[^()]*?>\('(\/[^']*)',\s*'(\w+)'/g
const normalize = (path) => path
  .replace(/\$\{query\([^}]*\}?\)\}/g, '')
  .replace(/(?<!\/)\$\{[^}]*\}/g, '')
  .replace(/\$\{[^}]*\}/g, '{}')
  .split('?')[0]
for (const m of source.matchAll(call)) used.add(`${m[3] ?? 'GET'} ${normalize(m[2])}`)
for (const m of source.matchAll(second)) used.add(`${m[2]} ${m[1]}`)

const spec = await (await fetch(`${url}/api-json`)).json()
const routes = Object.entries(spec.paths).flatMap(([path, ops]) =>
  Object.keys(ops).map((m) => `${m.toUpperCase()} ${path.replace(/\{[^}]+\}/g, '{}')}`))
const missing = routes.filter((r) => !used.has(r) && !IGNORED[r])

console.log(`${routes.length} rotas, ${routes.length - missing.length - Object.keys(IGNORED).length} usadas, ${Object.keys(IGNORED).length} sem tela de propósito`)
if (missing.length) {
  console.log('Sem uso no front:\n  ' + missing.join('\n  '))
  process.exit(1)
}
