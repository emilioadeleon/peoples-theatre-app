import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Visual Studio creates a .vs folder with index files Windows keeps
      // locked open, which crashes Vite's watcher with EBUSY. Ignore it.
      ignored: ['**/.vs/**'],
    },
  },
})
