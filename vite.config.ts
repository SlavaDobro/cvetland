import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// На GitHub Pages сайт живёт по адресу https://slavadobro.github.io/cvetland/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/cvetland/' : '/',
  plugins: [react(), tailwindcss()],
}))
