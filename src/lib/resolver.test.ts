import { beforeEach, expect, it, vi } from 'vitest'

const get = vi.hoisted(() => vi.fn())
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
  CapacitorHttp: { get },
}))
import { resolver } from './resolver'

const CURTO = 'https://maps.app.goo.gl/AbC'
const OK = {
  tipo: 'ok',
  destino: { exato: true, link: 'https://waze.com/ul?ll=-23.5505,-46.6333&navigate=yes' },
}
const CONFERIR = { tipo: 'ok', destino: { ...OK.destino, exato: false } }
beforeEach(() => void get.mockReset())

it('usa o redirecionamento e se identifica como desktop', async () => {
  get.mockResolvedValue({ url: 'https://www.google.com/maps/place/X/data=!3d-23.5505!4d-46.6333', data: '' })
  expect(await resolver(CURTO)).toEqual(OK)
  expect(get.mock.calls[0][0].headers['User-Agent']).not.toContain('Android')
})

it('sem redirecionamento, lê o pino do HTML e pede conferência', async () => {
  get.mockResolvedValue({ url: CURTO, data: '<a href="x!3d-23.5505!4d-46.6333">' })
  expect(await resolver(CURTO)).toEqual(CONFERIR)
})

it('sem pino no HTML, faz a consulta do lugar e pede conferência', async () => {
  get
    .mockResolvedValueOnce({ url: CURTO, data: '<link href="/maps/preview/place?a=1&amp;pb=!1m2">' })
    .mockResolvedValueOnce({ url: '', data: '[[null,null,-23.5505,-46.6333]]' })
  expect(await resolver(CURTO)).toEqual(CONFERIR)
  expect(get.mock.calls[1][0].url).toBe('https://www.google.com/maps/preview/place?a=1&pb=!1m2')
})

it('mostra erro quando não há rede', async () => {
  get.mockRejectedValue(new Error('offline'))
  expect((await resolver(CURTO)).tipo).toBe('erro')
})

it('se a consulta do lugar falhar, segue com o nome', async () => {
  get
    .mockResolvedValueOnce({
      url: 'https://www.google.com/maps/place/Padaria+Central/data=!4m2',
      data: '<link href="/maps/preview/place?a=1">',
    })
    .mockRejectedValueOnce(new Error('offline'))
  expect(await resolver(CURTO)).toEqual({
    tipo: 'ok',
    destino: { exato: false, link: 'https://waze.com/ul?q=Padaria%20Central&navigate=yes' },
  })
  expect(get).toHaveBeenCalledTimes(2)
})
