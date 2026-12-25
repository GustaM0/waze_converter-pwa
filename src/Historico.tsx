import { useState } from 'react'
import { Icone } from './Icone'
import { abrirWaze } from './lib/abrirWaze'
import { compartilharLocal, localDoWaze } from './lib/compartilharLocal'
import { dataDoItem, type Item } from './lib/historico'

export function Historico({ itens, onLimpar }: { itens: Item[]; onLimpar: () => void }) {
  const [aviso, setAviso] = useState('')

  async function enviar(item: Item) {
    // A data evita que um ponto antigo pareça a localização atual
    const titulo = item.minha ? `${item.titulo} em ${dataDoItem(item)}` : item.titulo
    try {
      const r = await compartilharLocal({ ...localDoWaze(item.link), titulo })
      setAviso(r === 'copiado' ? 'Copiado. Cole na conversa.' : '')
    } catch {
      setAviso('Não consegui compartilhar.')
    }
  }

  function limpar() {
    if (!confirm('Apagar todo o histórico?')) return
    setAviso('')
    onLimpar()
  }

  if (!itens.length) return null

  return (
    <section className="historico">
      <div className="titulo">
        <h2>Histórico</h2>
        <button type="button" onClick={limpar}>
          Limpar
        </button>
      </div>
      <ul className="lista">
        {itens.map((item) => (
          <li key={item.link}>
            <button type="button" onClick={() => void abrirWaze(item.link)}>
              <span>
                {item.titulo}
                <small>{dataDoItem(item)}</small>
              </span>
            </button>
            <button
              type="button"
              aria-label={`Compartilhar ${item.titulo}`}
              onClick={() => void enviar(item)}
            >
              <Icone nome="enviar" />
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{aviso}</p>
    </section>
  )
}
