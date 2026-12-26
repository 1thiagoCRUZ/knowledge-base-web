/** Único ponto que fala com a API: token, renovação de sessão e erros. */
const BASE = '/backend'
const REFRESH_KEY = 'sb.refresh'
const ACCESS_KEY = 'sb.access'

// Sobrevive a recarregar a aba. Sem isso, cada F5 gastaria um token de renovação,
// e uma recarga no meio da troca encerraria a sessão.
let accessToken: string | null = sessionStorage.getItem(ACCESS_KEY)
let onSignOut: () => void = () => {}

export const setSignOutHandler = (handler: () => void) => {
  onSignOut = handler
}
export const hasSession = () => localStorage.getItem(REFRESH_KEY) !== null
/** Caminho devolvido pela API (ex.: URL assinada) visto pelo navegador. */
export const apiHref = (path: string) => BASE + path

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface Tokens { access_token: string; refresh_token: string }

function keep(tokens: Tokens) {
  accessToken = tokens.access_token
  sessionStorage.setItem(ACCESS_KEY, tokens.access_token)
  localStorage.setItem(REFRESH_KEY, tokens.refresh_token)
}
export function dropSession() {
  accessToken = null
  sessionStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function send(path: string, method: string, body?: unknown) {
  const form = body instanceof FormData
  try {
    return await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && !form && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Sem conexão com a API. Ela está rodando? (npm run start:dev)')
  }
}

async function fail(res: Response): Promise<never> {
  if (res.status === 429) throw new ApiError(429, 'Muitas tentativas. Espere um minuto.')
  if (res.status >= 500) throw new ApiError(res.status, 'A API falhou ou está fora do ar. Confira o terminal dela.')
  const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null
  const message = Array.isArray(body?.message) ? body.message.join('. ') : body?.message
  throw new ApiError(res.status, message ?? `Erro ${res.status}`)
}

/**
 * Cada refresh token vale uma vez: só uma renovação por vez, inclusive entre
 * abas (Web Locks). Reutilizar um token antigo encerra a sessão.
 */
let refreshing: Promise<boolean> | null = null
function refresh(): Promise<boolean> {
  refreshing ??= navigator.locks
    .request(REFRESH_KEY, async () => {
      const token = localStorage.getItem(REFRESH_KEY)
      if (!token) return false
      const res = await send('/auth/refresh', 'POST', { refresh_token: token })
      if (res.status === 401) {
        dropSession()
        return false
      }
      if (!res.ok) return fail(res)
      keep((await res.json()) as Tokens)
      return true
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

async function request(path: string, method: string, body?: unknown) {
  if (!accessToken) await refresh()
  let res = await send(path, method, body)
  if (res.status === 401 && (await refresh())) res = await send(path, method, body)
  if (res.status === 401) onSignOut()
  if (!res.ok) return fail(res)
  return res
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await request(path, method, body)
  return (res.status === 204 ? undefined : await res.json()) as T
}

/** Baixa um arquivo de rota autenticada. */
export async function download(path: string, filename: string) {
  const blob = await (await request(path, 'GET')).blob()
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function login(email: string, password: string) {
  accessToken = null
  const res = await send('/auth/login', 'POST', { email, password })
  if (!res.ok) return fail(res)
  keep((await res.json()) as Tokens)
}

export async function logout() {
  const token = localStorage.getItem(REFRESH_KEY)
  if (token) await send('/auth/logout', 'POST', { refresh_token: token }).catch(() => {})
  dropSession()
}

/** Monta query string ignorando valores vazios. */
export function query(params: Record<string, string | number | boolean | null | undefined>) {
  const q = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') q.set(key, String(value))
  }
  const text = q.toString()
  return text ? `?${text}` : ''
}
