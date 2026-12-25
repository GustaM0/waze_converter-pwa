import { Capacitor } from '@capacitor/core'
import { CapacitorShareTarget } from '@capgo/capacitor-share-target'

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
    const texto = new URLSearchParams(location.hash.slice(1)).get('link')
    if (!texto) return
    history.replaceState(null, '', location.pathname)
    receber(texto)
  }
  ler()
  window.addEventListener('hashchange', ler)
  return () => window.removeEventListener('hashchange', ler)
}
