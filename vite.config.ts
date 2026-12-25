import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // O service worker é só para a web; dentro do Capacitor ele serviria cache antigo
    mode !== 'native' &&
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script',
        manifest: {
          name: 'Gumapper',
          short_name: 'Gumapper',
          lang: 'pt-BR',
          start_url: '/',
          display: 'standalone',
          background_color: '#f2f2f7',
          theme_color: '#f2f2f7',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          ],
        },
      }),
  ],
}))
