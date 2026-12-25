import { describe, expect, it } from 'vitest'
import { converterUrl, coordenadasDoTexto, extrairUrl } from './maps'

const LL = 'https://waze.com/ul?ll=-23.5505,-46.6333&navigate=yes'
const conv = (u: string) => converterUrl(new URL(u))

describe('converterUrl', () => {
  it.each([
    ['pino, ignorando o centro da tela', 'https://www.google.com/maps/place/Padaria/@-23.9,-46.9,17z/data=!8m2!3d-23.5505!4d-46.6333'],
    ['q com coordenadas', 'https://maps.google.com/?q=-23.5505,-46.6333'],
    ['search com coordenadas', 'https://www.google.com/maps/search/-23.5505,+-46.6333?entry=tts'],
    ['destino de rota', 'https://www.google.com/maps/dir/?api=1&destination=-23.5505,-46.6333'],
    ['página de consentimento', 'https://consent.google.com/m?continue=https%3A%2F%2Fmaps.google.com%2F%3Fq%3D-23.5505%2C-46.6333'],
  ])('%s', (_, u) => expect(conv(u)).toEqual({ exato: true, link: LL }))

  it('usa busca quando só há nome', () =>
    expect(conv('https://www.google.com/maps/place/Padaria+S%C3%A3o+Jo%C3%A3o/data=!4m2')).toEqual({
      exato: false,
      link: 'https://waze.com/ul?q=Padaria%20S%C3%A3o%20Jo%C3%A3o&navigate=yes',
    }))

  it('não usa o centro da tela como destino', () =>
    expect(conv('https://www.google.com/maps/@-23.55,-46.63,15z')).toBeNull())
})

describe('entrada', () => {
  it('extrai o link do meio do texto', () =>
    expect(extrairUrl('Padaria\nhttps://maps.app.goo.gl/AbC123')?.href).toBe('https://maps.app.goo.gl/AbC123'))
  it('aceita a página de consentimento', () =>
    expect(extrairUrl('https://consent.google.com/m?continue=x')).not.toBeNull())
  it('recusa outros domínios', () =>
    expect(extrairUrl('https://google.com.evil.com/maps')).toBeNull())
  it('recusa coordenadas fora da faixa', () => expect(coordenadasDoTexto('120,-46')).toBeNull())
})
