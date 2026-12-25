const TRACOS = {
  enviar: 'M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3',
  localizar: 'M21 3 3 10.5l7.5 3L13.5 21z',
}

export const Icone = ({ nome }: { nome: keyof typeof TRACOS }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={TRACOS[nome]} />
  </svg>
)
