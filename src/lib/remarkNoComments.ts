interface Node { type: string; value?: string; children?: Node[] }

/** Comentários HTML são instruções para o app: não aparecem na nota nem no slide. */
export function remarkNoComments() {
  const clean = (node: Node) => {
    if (!node.children) return
    node.children = node.children.filter((child) => {
      if (child.type !== 'html') {
        clean(child)
        return true
      }
      child.value = child.value?.replace(/<!--[\s\S]*?-->/g, '')
      return Boolean(child.value?.trim())
    })
  }
  return clean
}
