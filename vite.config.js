import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { adminPlugin } from './admin/plugin.js'

export default defineConfig({
  plugins: [react(), adminPlugin()],
})
