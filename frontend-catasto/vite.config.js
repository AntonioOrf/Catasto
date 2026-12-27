import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import process from 'node:process'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    open: true,
    // Il pannello /admin usa un cookie valido solo sulla stessa origine.
    proxy: { '/api/admin': 'http://localhost:3005' },
  },
  resolve: {
    alias: {
      '@catasto/shared': path.resolve(import.meta.dirname, '../packages/shared/src/index.ts'),
    },
  },
  test: {
    // I test di componenti e hook dichiarano `@vitest-environment jsdom`.
    environment: 'node',
    // Da Node 25 il localStorage nativo copre quello di jsdom e i test falliscono.
    execArgv: Number(process.versions.node.split('.')[0]) >= 25 ? ['--no-experimental-webstorage'] : [],
    setupFiles: ['./src/test/setup.ts'],
  },
})
