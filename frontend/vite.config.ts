import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools:false,
  plugins: [react(), tailwindcss()],

  server:{
    proxy:{
      '/api':{
        target:'http://localhost:8765',
        changeOrigin:true
      }
    }
  },
  build:{
    outDir:'../src/apibuilder/web',
    emptyOutDir:true
  }
})
