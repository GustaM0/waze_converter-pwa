import { beforeEach, expect, it, vi } from 'vitest'
import {
  definirEscolha,
  guardar,
  lerEscolha,
  lerHistorico,
  limparHistorico,
  tituloDoDestino,
} from './historico'

const item = (n: number) => ({ titulo: `Local ${n}`, link: `https://waze.com/ul?q=${n}`, quando: n })
let dados: Map<string, string>

beforeEach(() => {
  dados = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (c: string) => dados.get(c) ?? null,
    setItem: (c: string, v: string) => void dados.set(c, v),
    removeItem: (c: string) => void dados.delete(c),
  })
  definirEscolha('sim')
})

it('não grava nada antes da escolha', () => {
  dados.clear()
  expect(lerEscolha()).toBeNull()
  expect(guardar(item(1))).toEqual([])
  expect(dados.size).toBe(0)
})

it('ao recusar, apaga os locais e não grava novos', () => {
  guardar(item(1))
  definirEscolha('nao')
  expect(guardar(item(2))).toEqual([])
  expect([...dados]).toEqual([['gumapper:salvar-historico', 'nao']])
})

it('volta a perguntar quando a escolha é desfeita', () => {
  definirEscolha(null)
  expect(lerEscolha()).toBeNull()
})

it('guarda os 10 mais recentes, do mais novo para o mais antigo', () => {
  for (let n = 1; n <= 12; n++) guardar(item(n))
  expect(lerHistorico().map((i) => i.quando)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3])
})

it('não repete o mesmo destino', () => {
  guardar(item(1))
  guardar(item(2))
  guardar({ ...item(1), quando: 3 })
  expect(lerHistorico().map((i) => i.titulo)).toEqual(['Local 1', 'Local 2'])
})

it('limpa o histórico', () => {
  guardar(item(1))
  limparHistorico()
  expect(lerHistorico()).toEqual([])
})

it.each(['{', '{}', 'null', '[null, {"titulo":"x"}, {"titulo":"x","quando":1,"link":"javascript:1"}]'])(
  'ignora conteúdo inválido: %s',
  (salvo) => {
    dados.set('gumapper:historico', salvo)
    expect(lerHistorico()).toEqual([])
  },
)

it('continua funcionando com o armazenamento bloqueado', () => {
  const bloqueado = () => {
    throw new Error('bloqueado')
  }
  vi.stubGlobal('localStorage', { getItem: bloqueado, setItem: bloqueado, removeItem: bloqueado })
  expect(definirEscolha('sim')).toBe('nao')
  expect(guardar(item(1))).toEqual([])
  expect(limparHistorico()).toEqual([])
})

it.each([
  ['https://www.google.com/maps/place/Padaria+S%C3%A3o+Jo%C3%A3o/data=!3d-23.5!4d-46.6', 'll=-23.5,-46.6', 'Padaria São João'],
  ['-23.5,-46.6', 'll=-23.5,-46.6', '-23.5,-46.6'],
  ['https://www.google.com/maps?q=Mercado', 'q=Mercado', 'Mercado'],
])('dá um título a %s', (texto, consulta, titulo) =>
  expect(tituloDoDestino(texto, `https://waze.com/ul?${consulta}&navigate=yes`)).toBe(titulo))
