import { useEffect, useState } from 'react'
import { Icone } from './Icone'
import { compartilharLocal, localDoWaze, minhaLocalizacao, type Local } from './lib/compartilharLocal'

const VALIDADE = 2 * 60 * 1000

type Props = { linkWaze?: string; onLocalizar: (local: Local) => void }

export function CompartilharLocal({ linkWaze, onLocalizar }: Props) {
  const [meuLocal, setMeuLocal] = useState<(Local & { obtidoEm: number }) | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!meuLocal) return
    const id = setTimeout(() => setMeuLocal(null), VALIDADE)
    return () => clearTimeout(id)
  }, [meuLocal])

  async function localizar() {
    setAviso('')
    setMeuLocal(null)
    setBuscando(true)
    try {
      const local = await minhaLocalizacao()
      setMeuLocal({ ...local, obtidoEm: Date.now() })
      onLocalizar(local)
    } catch (e) {
      setAviso((e as Error).message)
    } finally {
      setBuscando(false)
    }
  }

  async function enviar(local: Local) {
    try {
      const r = await compartilharLocal(local)
      setAviso(r === 'copiado' ? 'Copiado. Cole na conversa.' : '')
      return r !== 'cancelado'
    } catch {
      setAviso('Não consegui compartilhar.')
      return false
    }
  }

  async function enviarMeuLocal() {
    if (!meuLocal) return
    // O iOS pausa o setTimeout em segundo plano, então a validade é conferida também aqui
    if (Date.now() - meuLocal.obtidoEm > VALIDADE) {
      setMeuLocal(null)
      setAviso('Essa localização ficou antiga. Obtenha de novo.')
      return
    }
    if (await enviar(meuLocal)) setMeuLocal(null)
  }

  return (
    <section className="compartilhar">
      <div className="lista">
        {linkWaze && (
          <button type="button" onClick={() => void enviar(localDoWaze(linkWaze))}>
            <Icone nome="enviar" />
            Compartilhar este local
          </button>
        )}
        {meuLocal ? (
          <button type="button" onClick={() => void enviarMeuLocal()}>
            <Icone nome="enviar" />
            Enviar minha localização
          </button>
        ) : (
          <button type="button" disabled={buscando} onClick={() => void localizar()}>
            <Icone nome="localizar" />
            {buscando ? 'Localizando…' : 'Obter minha localização'}
          </button>
        )}
      </div>
      <p role="status">{aviso}</p>
    </section>
  )
}
