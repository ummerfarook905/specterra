import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    base: "/",
    server: {
      // Forwards CRM requests, such as the contact form, to the real server.
      // This only applies to the dev server, not to the built site.
      proxy: env.VITE_PROXY_TARGET
        ? {
            '/api/v1': {
              target: env.VITE_PROXY_TARGET,
              changeOrigin: true,
            },
          }
        : undefined,
    },
  }
})
