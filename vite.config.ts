import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createApiMiddleware } from './server/api.ts'

function apiPlugin(): Plugin {
  const middleware = createApiMiddleware()

  return {
    name: 'museum-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

export default defineConfig(() => ({
  plugins: [react(), apiPlugin()],
}))
