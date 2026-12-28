# Caderno de estudos (front)

React 19, Vite, TypeScript, React Router, TanStack Query.

## Rodar
1. Na API (`knowledge-base-api`): `npm run start:dev`
2. Aqui: `npm install` e `npm run dev` → http://localhost:5173

`API_URL` muda o alvo do proxy; `VITE_API_PUBLIC_URL` é o endereço mostrado na tela do webhook (ver `.env.example`).

## Conferir
- `npm run check`: tipos, lint, testes e build.
- `npm run check:api`: rotas da API que o front não usa (precisa da API rodando).

## Arquitetura
```
src/app/            router (lazy por rota), layout e rotas; é onde features se combinam
src/features/<x>/   api.ts (chamadas e cache) e components/ (com CSS Modules)
src/components/ui/  peças sem regra de negócio
src/lib/            cliente HTTP, cache, formatação
src/types/          entidades da API
```
- Compartilhado → features → app. Feature não importa feature (o lint barra).
- Dado do servidor fica no TanStack Query; filtro e aba, na URL. A mutação declara em `meta.invalidates` o que refaz.
- Só `lib/http.ts` chama a API.

## Limites conhecidos
- Publicar exige um proxy `/backend` para a API (o do Vite vale só em desenvolvimento).
- O token de renovação fica no `localStorage` e o de acesso no `sessionStorage`.
- Fechar a aba bem no meio de uma renovação exige entrar de novo (o token antigo já foi usado).

## Apresentar uma nota como slides

Uma nota com `<!-- tema: ondas -->` ganha o botão **Apresentar**.

- `---` separa os slides.
- `<!-- modelo: capa -->` escolhe o desenho: `capa`, `secao`, `encerramento`, `pergunta`, `checkpoint`, `cartoes`, `linha`, `fluxo`, `codigo` ou `tabela`.
- `# ` é o título; uma linha antes dele vira o rótulo pequeno.
- Cada `## ` vira um cartão; `{destaque}` no fim pinta o cartão.
- Logo (opcional, fora do repositório): `logo.png` e `logo-caixa.png` em `src/features/slides/temas/ondas/local/`.
