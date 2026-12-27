import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:5198'
export default defineConfig({
  testDir: './e2e', workers: 1, timeout: 360000, reporter: 'list',
  use: { actionTimeout: 9000, baseURL, channel: process.env.CHROME_CHANNEL || 'chrome', trace: 'off' },
  webServer: [
    { command: 'node scripts/e2e.js', cwd: '../server', url: 'http://127.0.0.1:5098/health', timeout: 180000 },
    { command: 'npm run dev -- --port 5198 --host 127.0.0.1', url: baseURL,
      env: { VITE_API_URL:'http://127.0.0.1:5098/api' } }
  ]
})

