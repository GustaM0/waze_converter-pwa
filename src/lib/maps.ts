export type Destino = { exato: boolean; link: string }

const HOSTS_CURTOS = ['maps.app.goo.gl', 'goo.gl']
const HOST_GOOGLE = /^((www|maps|consent)\.)?google\.com(\.br)?$/
const NUM = String.raw`(-?\d{1,3}(?:\.\d+)?)`

export function extrairUrl(texto: string): URL | null {
  const achado = texto.match(/https:\/\/[^\s<>"]+/)?.[0].replace(/[),.;]+$/, '')
  if (!achado) return null
  try {
    const url = new URL(achado)
    const valido = HOSTS_CURTOS.includes(url.hostname) || HOST_GOOGLE.test(url.hostname)
    return valido ? url : null
  } catch {
    return null
  }
}

export const ehLinkCurto = (url: URL) => HOSTS_CURTOS.includes(url.hostname)

function wazePorCoordenada(lat: string, lng: string): Destino | null {
  if (Math.abs(+lat) > 90 || Math.abs(+lng) > 180) return null
  return { exato: true, link: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` }
}

export function wazePorBusca(nome: string): Destino {
  return { exato: false, link: `https://waze.com/ul?q=${encodeURIComponent(nome)}&navigate=yes` }
}

export function coordenadasDoTexto(texto: string): Destino | null {
  const m = texto.trim().match(new RegExp(`^${NUM}\\s*,\\s*${NUM}$`))
  return m ? wazePorCoordenada(m[1], m[2]) : null
}

function decodificar(s: string) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export function converterUrl(url: URL): Destino | null {
  // Links de consentimento ou intermediários trazem o endereço real em um parâmetro
  const interno = url.searchParams.get('continue') ?? url.searchParams.get('link')
  if (interno) {
    const real = extrairUrl(interno)
    if (real) return converterUrl(real)
  }

  const s = decodificar(url.href)

  // !3d/!4d é o pino. O trecho "@lat,lng" é só o centro da tela: não usar.
  const pino = [...s.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)].at(-1)
  if (pino) return wazePorCoordenada(pino[1], pino[2])

  const p = url.searchParams
  const consulta = p.get('destination') ?? p.get('daddr') ?? p.get('query') ?? p.get('q')
  if (consulta) return coordenadasDoTexto(consulta) ?? wazePorBusca(consulta)

  const trecho = s.match(/\/(?:search|place)\/([^/@?]+)/)?.[1]?.replace(/\+/g, ' ')
  if (trecho) return coordenadasDoTexto(trecho) ?? wazePorBusca(trecho)

  return null
}
