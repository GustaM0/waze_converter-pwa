import { describe, expect, it } from 'vitest'
import { lerLinkDoHash } from './compartilhamento'
import { resolver } from './resolver'

const LINK = 'https://www.google.com/maps?q=Nome+do+Lugar+-+Cidade&ftid=0x94ce59:0x1a2b3c'

describe('lerLinkDoHash', () => {
  it.each([
    ['sem codificar', `#link=${LINK}`],
    ['codificado', `#link=${encodeURIComponent(LINK)}`],
  ])('link com "+" %s mantém o nome inteiro na busca do Waze', async (_, hash) => {
    const texto = lerLinkDoHash(hash)
    expect(texto).toBe(LINK)
    expect(await resolver(texto!)).toEqual({
      tipo: 'ok',
      destino: {
        exato: false,
        link: 'https://waze.com/ul?q=Nome%20do%20Lugar%20-%20Cidade&navigate=yes',
      },
    })
  })

  it('devolve o texto bruto quando a codificação é inválida', () =>
    expect(lerLinkDoHash('#link=100%')).toBe('100%'))

  it.each(['', '#', '#link=', '#outro=x'])('ignora hash sem link: "%s"', (hash) =>
    expect(lerLinkDoHash(hash)).toBeNull())
})
