export type Local = { titulo: string; waze: string; maps: string }

export function localDoWaze(linkWaze: string): Local {
  const p = new URL(linkWaze).searchParams
  const consulta = p.get('ll') ?? p.get('q') ?? ''
  const waze = p.has('ll')
    ? `https://waze.com/ul?ll=${consulta}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(consulta)}&navigate=yes`
  return {
    titulo: p.has('ll') ? 'Localização' : consulta,
    waze,
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`,
  }
}

export function minhaLocalizacao(): Promise<Local> {
  return new Promise((ok, falha) => {
    if (!navigator.geolocation) return falha(new Error('Este navegador não informa a localização.'))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const ll = `${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`
        ok({ ...localDoWaze(`https://waze.com/ul?ll=${ll}`), titulo: 'Minha localização' })
      },
      (e) =>
        falha(
          new Error(
            e.code === e.PERMISSION_DENIED
              ? 'Permita o acesso à localização nos ajustes do navegador.'
              : 'Não consegui obter sua localização. Tente de novo.',
          ),
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  })
}

export const textoDoLocal = (l: Local) => `📍 ${l.titulo}\n\nWaze: ${l.waze}\n\nGoogle Maps: ${l.maps}`

/** Precisa ser chamada direto no toque: o iOS bloqueia o menu se houver espera antes. */
export async function compartilharLocal(l: Local): Promise<'compartilhado' | 'copiado' | 'cancelado'> {
  const text = textoDoLocal(l)
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return 'compartilhado'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelado'
    }
  }
  await navigator.clipboard.writeText(text)
  return 'copiado'
}
