import { useCallback, useEffect, useState } from 'react'
import { abrirWaze } from './lib/abrirWaze'
import { ouvirCompartilhamento } from './lib/compartilhamento'
import { resolver, type Resultado } from './lib/resolver'

export default function App() {
  const [texto, setTexto] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)

  const processar = useCallback(async (entrada: string) => {
    setTexto(entrada)
    setResultado(null)
    setCarregando(true)
    const r = await resolver(entrada)
    setCarregando(false)
    setResultado(r)
    // Só abre sozinho quando a posição é exata; o resto pede conferência
    if (r.tipo === 'ok' && r.destino.exato) await abrirWaze(r.destino.link).catch(() => {})
  }, [])

  useEffect(() => ouvirCompartilhamento((t) => void processar(t)), [processar])

  return (
    <main>
      <h1>Maps para Waze</h1>
      <form onSubmit={(e) => { e.preventDefault(); void processar(texto) }}>
        <label htmlFor="link">Link do Google Maps ou coordenadas</label>
        <textarea id="link" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button disabled={!texto.trim() || carregando}>
          {carregando ? 'Abrindo…' : 'Converter'}
        </button>
      </form>

      <section aria-live="polite">
        {resultado?.tipo === 'ok' && (
          <>
            {!resultado.destino.exato && (
              <p>Não consegui confirmar o ponto exato. Confira o destino no Waze.</p>
            )}
            <button onClick={() => void abrirWaze(resultado.destino.link)}>Abrir no Waze</button>
          </>
        )}
        {resultado?.tipo === 'link-curto-na-web' && (
          <p>O navegador não consegue ler links curtos. Use o app Android ou, no iPhone, o atalho.</p>
        )}
        {resultado?.tipo === 'erro' && <p role="alert">{resultado.mensagem}</p>}
      </section>
    </main>
  )
}
