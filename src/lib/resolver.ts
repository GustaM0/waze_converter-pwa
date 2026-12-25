import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { converterUrl, coordenadasDoTexto, ehLinkCurto, extrairUrl, type Destino } from './maps'

export type Resultado =
  | { tipo: 'ok'; destino: Destino }
  | { tipo: 'link-curto-na-web' }
  | { tipo: 'erro'; mensagem: string }

const erro = (mensagem: string): Resultado => ({ tipo: 'erro', mensagem })

// Para navegadores Android, o Google pode responder 200 com uma página sem coordenadas.
// Por isso a requisição se identifica como desktop.
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
}

async function baixar(url: string) {
  // Requisição nativa: não passa pelo CORS e segue os redirecionamentos
  const r = await CapacitorHttp.get({
    url,
    headers: HEADERS,
    responseType: 'text',
    connectTimeout: 10000,
    readTimeout: 10000,
  })
  const corpo = typeof r.data === 'string' ? r.data : JSON.stringify(r.data ?? '')
  return { url: r.url, corpo: corpo.replace(/&amp;/g, '&') }
}

// Coordenada achada solta na página pode ser de outro lugar ou do centro do mapa:
// não é tratada como exata, para o usuário conferir antes de abrir o Waze.
function aConferir(lat: string, lng: string): Destino | null {
  const destino = coordenadasDoTexto(`${lat},${lng}`)
  return destino && { ...destino, exato: false }
}

/** Tenta, em ordem: redirecionamento, pino no HTML, consulta do lugar e, por fim, o nome. */
async function expandir(curto: URL): Promise<Destino | null> {
  const pagina = await baixar(curto.href)

  const final = extrairUrl(pagina.url ?? '')
  const porUrl = final && !ehLinkCurto(final) ? converterUrl(final) : null
  if (porUrl?.exato) return porUrl

  const pino = pagina.corpo.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
  const porPino = pino && aConferir(pino[1], pino[2])
  if (porPino) return porPino

  // Usar o endereço exatamente como veio na página, sem remontar o parâmetro pb=
  const consulta = pagina.corpo.match(/href="(\/maps\/preview\/place\?[^"]+)"/)?.[1]
  if (consulta) {
    // Se esta consulta falhar, ainda dá para seguir com o nome do lugar
    const lugar = await baixar(`https://www.google.com${consulta}`).catch(() => null)
    const c = lugar?.corpo.match(/\[null,null,(-?\d+\.\d+),(-?\d+\.\d+)\]/)
    const porConsulta = c && aConferir(c[1], c[2])
    if (porConsulta) return porConsulta
  }

  const link = pagina.corpo.match(/https:\/\/(?:www|maps)\.google\.com\/maps\/place\/[^\s"'<>\\]+/)?.[0]
  const url = link ? extrairUrl(link) : null
  return porUrl ?? (url && converterUrl(url))
}

export async function resolver(texto: string): Promise<Resultado> {
  const coordenadas = coordenadasDoTexto(texto)
  if (coordenadas) return { tipo: 'ok', destino: coordenadas }

  const url = extrairUrl(texto)
  if (!url) return erro('Não encontrei um link do Google Maps nesse texto.')

  if (ehLinkCurto(url)) {
    if (!Capacitor.isNativePlatform()) return { tipo: 'link-curto-na-web' }
    try {
      const destino = await expandir(url)
      return destino ? { tipo: 'ok', destino } : erro('Esse link não traz um local definido.')
    } catch {
      return erro('Não consegui abrir o link. Verifique sua internet.')
    }
  }

  const destino = converterUrl(url)
  return destino ? { tipo: 'ok', destino } : erro('Esse link não traz um local definido.')
}
