export interface Token { text: string; kind?: 'tag' | 'attr' | 'string' | 'comment' }

/** Cores de HTML para os slides; outras linguagens saem sem cor. */
export function highlightHtml(code: string): Token[] {
  const tokens: Token[] = []
  const push = (text: string, kind?: Token['kind']) => text && tokens.push({ text, kind })
  for (const part of code.split(/(<!--[\s\S]*?-->|<[^>\n]*>)/)) {
    if (part.startsWith('<!--')) push(part, 'comment')
    else if (!part.startsWith('<')) push(part)
    else
      for (const [i, piece] of part.split(/("[^"]*"|^<\/?!?[\w-]+|\/?>$)/).entries()) {
        if (i % 2) push(piece, piece.startsWith('"') ? 'string' : 'tag')
        else for (const [j, word] of piece.split(/([\w-]+)/).entries()) push(word, j % 2 ? 'attr' : undefined)
      }
  }
  return tokens
}
