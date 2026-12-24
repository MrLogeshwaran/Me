import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The animation scripts attach to the page once, when it loads, so an edit in src
// reloads the whole page instead of hot-swapping a single component.
const reloadOnEdit = {
  name: 'reload-on-edit',
  handleHotUpdate({ file, server }) {
    if (!file.includes('/src/')) return
    server.ws.send({ type: 'full-reload' })
    return []
  },
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), reloadOnEdit],
  server:{
    port:4001
  }
})
