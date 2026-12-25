import { expect, it } from 'vitest'
import { localDoWaze } from './compartilharLocal'

it('usa as coordenadas nos dois links', () =>
  expect(localDoWaze('https://waze.com/ul?ll=-23.5614,-46.6559&navigate=yes')).toEqual({
    titulo: 'Localização',
    waze: 'https://waze.com/ul?ll=-23.5614,-46.6559&navigate=yes',
    maps: 'https://www.google.com/maps/search/?api=1&query=-23.5614%2C-46.6559',
  }))
it('mantém o nome inteiro, com acentos', () => {
  const l = localDoWaze(`https://waze.com/ul?q=${encodeURIComponent('Padaria São João & Cia')}&navigate=yes`)
  expect(l.titulo).toBe('Padaria São João & Cia')
  expect(new URL(l.maps).searchParams.get('query')).toBe('Padaria São João & Cia')
  expect(new URL(l.waze).searchParams.get('q')).toBe('Padaria São João & Cia')
})
