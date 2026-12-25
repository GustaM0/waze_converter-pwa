# Gumapper

Projeto pessoal e independente, sem vínculo com o Google ou o Waze.

Recebe um link de local do Google Maps (ou coordenadas) e abre o mesmo destino no Waze.
React + TypeScript + Vite, PWA, sem backend.

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes
npm run lint
npm run build   # versão web em dist/
```

O site aceita também `/#link=<texto codificado>`, usado pelo app Atalhos do iPhone.
Links curtos (`maps.app.goo.gl`) não funcionam no site sozinho, por causa do CORS:
é preciso o atalho do iPhone ou o app nativo.

O histórico guarda os 10 últimos locais no `localStorage` do aparelho, e só depois que a pessoa
aceita. Se ela recusar, apenas a recusa fica gravada.

## Vercel

Importe o repositório em **Add New → Project**. O `vercel.json` já define preset,
build e pasta de saída; não há variáveis de ambiente.

## Licença

[MIT](LICENSE)
