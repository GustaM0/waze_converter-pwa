import { localDoWaze } from './compartilharLocal'
import { extrairUrl } from './maps'

export type Item = { titulo: string; link: string; quando: number; minha?: boolean }
export type Escolha = 'sim' | 'nao'

const CHAVE = 'gumapper:historico'
const CHAVE_ESCOLHA = 'gumapper:salvar-historico'
const MAXIMO = 10

const ehItem = (i: Partial<Item> | null) =>
  typeof i?.titulo === 'string' &&
  typeof i.quando === 'number' &&
  !!i.link?.startsWith('https://waze.com/ul?')

/** `null` enquanto a pessoa não decidiu. */
export function lerEscolha(): Escolha | null {
  try {
    const e = localStorage.getItem(CHAVE_ESCOLHA)
    return e === 'sim' || e === 'nao' ? e : null
  } catch {
    return 'nao'
  }
}

/** Só a escolha é gravada em caso de recusa; os locais já salvos são apagados. */
export function definirEscolha(escolha: Escolha | null): Escolha | null {
  try {
    if (escolha !== 'sim') localStorage.removeItem(CHAVE)
    if (escolha) localStorage.setItem(CHAVE_ESCOLHA, escolha)
    else localStorage.removeItem(CHAVE_ESCOLHA)
    return escolha
  } catch {
    return 'nao'
  }
}

export function lerHistorico(): Item[] {
  if (lerEscolha() !== 'sim') return []
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(lista) ? lista.filter(ehItem) : []
  } catch {
    return []
  }
}

export function guardar(item: Item): Item[] {
  if (lerEscolha() !== 'sim') return []
  const lista = [item, ...lerHistorico().filter((i) => i.link !== item.link)].slice(0, MAXIMO)
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista))
  } catch {
    // Sem espaço: o histórico vale só até fechar o app
  }
  return lista
}

export function limparHistorico(): Item[] {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // Armazenamento bloqueado: não há nada salvo para apagar
  }
  return []
}

/** Usa o nome presente no link do Maps, que se perde quando o destino vira coordenada. */
export function tituloDoDestino(texto: string, linkWaze: string): string {
  const trecho = extrairUrl(texto)?.pathname.match(/\/place\/([^/@]+)/)?.[1]?.replace(/\+/g, ' ')
  if (trecho) {
    try {
      return decodeURIComponent(trecho)
    } catch {
      return trecho
    }
  }
  const coordenadas = new URL(linkWaze).searchParams.get('ll')
  return coordenadas ?? localDoWaze(linkWaze).titulo
}

export const dataDoItem = (i: Item) =>
  new Date(i.quando).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
