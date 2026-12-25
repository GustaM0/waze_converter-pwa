import { useCallback, useEffect, useRef, useState } from 'react'
import { CompartilharLocal } from './CompartilharLocal'
import { Historico } from './Historico'
import { PermissaoHistorico } from './PermissaoHistorico'
import { abrirWaze } from './lib/abrirWaze'
import { ouvirCompartilhamento } from './lib/compartilhamento'
import {
  definirEscolha,
  guardar,
  lerEscolha,
  lerHistorico,
  limparHistorico,
  tituloDoDestino,
  type Escolha,
  type Item,
} from './lib/historico'
import { resolver, type Resultado } from './lib/resolver'

export default function App() {
  const [texto, setTexto] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [historico, setHistorico] = useState(lerHistorico)
  const [escolha, setEscolha] = useState(lerEscolha)
  // Só em memória: o último local convertido ou obtido antes de a pessoa decidir
  const pendente = useRef<Item | null>(null)

  const registrar = useCallback((item: Item) => {
    if (lerEscolha() === null) pendente.current = item
    else setHistorico(guardar(item))
  }, [])

  function escolher(nova: Escolha | null) {
    const efetiva = definirEscolha(nova)
    setEscolha(efetiva)
    setHistorico(efetiva === 'sim' && pendente.current ? guardar(pendente.current) : lerHistorico())
    pendente.current = null
  }

  function desativar() {
    if (historico.length && !confirm('Desativar e apagar o histórico salvo?')) return
    escolher('nao')
  }

  const processar = useCallback(async (entrada: string) => {
    setTexto(entrada)
    setResultado(null)
    setCarregando(true)
    const r = await resolver(entrada)
    setCarregando(false)
    setResultado(r)
    if (r.tipo === 'ok') {
      const { link } = r.destino
      registrar({ titulo: tituloDoDestino(entrada, link), link, quando: Date.now() })
    }
    // Só abre sozinho quando a posição é exata; o resto pede conferência
    if (r.tipo === 'ok' && r.destino.exato) await abrirWaze(r.destino.link).catch(() => {})
  }, [registrar])

  useEffect(() => ouvirCompartilhamento((t) => void processar(t)), [processar])

  return (
    <main>
      <header>
        <img src="/icon-192.png" alt="" />
        <div>
          <h1>Gumapper</h1>
          <p>Do Google Maps para o Waze</p>
        </div>
      </header>
      <form onSubmit={(e) => { e.preventDefault(); void processar(texto) }}>
        <label htmlFor="link">Link do Google Maps ou coordenadas</label>
        <textarea
          id="link"
          rows={3}
          placeholder="Cole aqui"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button
          className={resultado?.tipo === 'ok' ? 'leve' : undefined}
          disabled={!texto.trim() || carregando}
        >
          {carregando ? 'Abrindo…' : 'Converter'}
        </button>
      </form>

      <section className="resultado" aria-live="polite">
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

      <CompartilharLocal
        linkWaze={resultado?.tipo === 'ok' ? resultado.destino.link : undefined}
        onLocalizar={({ titulo, waze }) =>
          registrar({ titulo, link: waze, quando: Date.now(), minha: true })
        }
      />

      {escolha === null && <PermissaoHistorico onEscolher={escolher} />}
      <Historico itens={historico} onLimpar={() => setHistorico(limparHistorico())} />

      <footer>
        <p>
          App independente e gratuito, sem vínculo, patrocínio ou aprovação do Google ou do Waze. As
          marcas citadas pertencem aos seus donos.
        </p>
        {escolha === null && <p>Nenhum local é salvo sem a sua permissão.</p>}
        {escolha === 'sim' && (
          <p>
            O histórico fica salvo só neste aparelho.{' '}
            <button type="button" onClick={desativar}>
              Desativar histórico
            </button>
          </p>
        )}
        {escolha === 'nao' && (
          <p>
            Histórico desativado: nenhum local é salvo.{' '}
            <button type="button" onClick={() => escolher(null)}>
              Ativar histórico
            </button>
          </p>
        )}
        <a href="https://github.com/GustaM0/waze_converter-pwa" target="_blank" rel="noreferrer">
          Código aberto (MIT) no GitHub
        </a>
      </footer>
    </main>
  )
}
