import { Capacitor } from '@capacitor/core'
import { CapacitorShareTarget } from '@capgo/capacitor-share-target'

// Não usar URLSearchParams: ele troca "+" por espaço e corta a URL no primeiro "&"
export function lerLinkDoHash(hash: string): string | null {
  const bruto = hash.match(/^#link=(.+)$/s)?.[1]
  if (!bruto) return null
  try {
    return decodeURIComponent(bruto)
  } catch {
    return bruto
  }
}

/** Chama `receber` com o texto compartilhado. Retorna a função de limpeza. */
export function ouvirCompartilhamento(receber: (texto: string) => void): () => void {
  if (Capacitor.isNativePlatform()) {
    const ouvinte = CapacitorShareTarget.addListener('shareReceived', (e) => {
      const texto = [e.title, ...(e.texts ?? [])].filter(Boolean).join('\n')
      if (texto) receber(texto)
    })
    return () => void ouvinte.then((o) => o.remove())
  }

  // Web: /#link=<texto codificado>, usado pelo app Atalhos do iPhone.
  // Vai no fragmento (#) porque ele não é enviado ao servidor nem fica em logs.
  const ler = () => {
    const texto = lerLinkDoHash(location.hash)
    if (!texto) return
    history.replaceState(null, '', location.pathname)
    receber(texto)
  }
  ler()
  window.addEventListener('hashchange', ler)
  return () => window.removeEventListener('hashchange', ler)
}
