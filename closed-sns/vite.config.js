import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages では「/リポジトリ名/」の下に置かれるため、BASE_PATH で切り替えます。
// Vercel やローカルでは未設定のまま（= "/"）で動きます。
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
})
