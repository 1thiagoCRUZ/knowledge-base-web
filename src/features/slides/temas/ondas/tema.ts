import big from './onda-grande.png'
import footer from './onda-rodape.png'

// O logo é opcional e não vai para o repositório: ponha logo.png e logo-caixa.png em ./local.
const local = import.meta.glob<string>('./local/*.png', { eager: true, query: '?url', import: 'default' })

export const theme = { big, footer, logo: local['./local/logo.png'], logoBoxed: local['./local/logo-caixa.png'] }
