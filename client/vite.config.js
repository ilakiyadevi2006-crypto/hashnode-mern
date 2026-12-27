import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
if (process.env.VERCEL_ENV === 'production' &&
    !/^https:\/\/[a-z0-9-]+\.onrender\.com\/api$/i.test(process.env.VITE_API_URL || '')) {
  throw new Error('Set VITE_API_URL to the HTTPS Render service URL ending in /api')
}
export default defineConfig({
  plugins: [react()],
  // Discover the reader and editor dependencies before the first lazy navigation.
  optimizeDeps: { entries: ['index.html', 'src/pages/*.jsx'] },
})
