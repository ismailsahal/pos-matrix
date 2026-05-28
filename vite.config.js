import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Change 'pos-matrix' to your GitHub repo name
export default defineConfig({
  plugins: [react()],
  base: '/pos-matrix/',
})
