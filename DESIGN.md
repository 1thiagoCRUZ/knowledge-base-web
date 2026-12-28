# Design

**Produto:** caderno de estudos de usuário único. Modo Operar; Ler na tela da página.

**Ideia:** um caderno calmo. Folha pontilhada (o usuário gosta) e virada de página; sem argolas ou abas
de enfeite. A referência do Lovable é só inspiração.

- Usar a largura da tela: listas e grades em várias colunas, painel lateral (`.split`) para formulários e
  informação de apoio. Nada de coluna estreita centralizada.
- Um menu só, lateral clara. Categoria é uma bolinha de cor. Flashcards são fichas que viram.
- Toda página de nota (ler, editar, criar) é uma folha pautada com margem e data no topo (`.paper`, `PaperDate`).
  Ações ficam fora do papel. Dentro dele tudo na vertical é múltiplo de 2rem.
- Tema claro por padrão; escuro disponível.

**Movimento:** ao mudar de página a folha de cima é puxada para a lombada (View Transitions, 340 ms), ficha que vira em 3D, ficha que
levanta no hover. Trocar de aba ou digitar na busca não vira a folha. `prefers-reduced-motion` desliga tudo.

**Fonte:** Source Sans 3; código em Comic Mono (cara de escrito à mão), sem caixa. Inter está vetada.

Tokens em `src/styles/base.css`.

**Ícones:** Phosphor. Menu em `duotone`, seção aberta e estados ligados (favorita, fixada) em `fill`, o resto em `regular`.
