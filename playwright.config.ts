import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 90000,
  use: {
    baseURL: 'http://localhost:5174',
    channel: 'chrome',
    headless: true,
  },
  webServer: [
    {
      command: 'uv run uvicorn backend.app.main:app --port 8001',
      env: {
        ...process.env,
        DATABASE_URL: 'sqlite:///./e2e_test.db',
        SEED_ON_STARTUP: '1',
      },
      port: 8001,
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: 'npx vite --config frontend/vite.e2e.config.ts --root frontend',
      port: 5174,
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
})
