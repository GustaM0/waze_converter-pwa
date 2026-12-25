import type { Escolha } from './lib/historico'

export function PermissaoHistorico({ onEscolher }: { onEscolher: (e: Escolha) => void }) {
  return (
    <section className="permissao" aria-labelledby="permissao-titulo">
      <h2 id="permissao-titulo">Salvar histórico?</h2>
      <p>
        Os 10 últimos locais, incluindo a sua localização quando você a obtiver, ficam salvos somente
        neste aparelho. Eles não são enviados para nenhum servidor nosso, e você pode apagar quando
        quiser.
      </p>
      <div>
        <button type="button" className="leve" onClick={() => onEscolher('nao')}>
          Não salvar
        </button>
        <button type="button" className="leve" onClick={() => onEscolher('sim')}>
          Salvar
        </button>
      </div>
    </section>
  )
}
