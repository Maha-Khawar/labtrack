import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development, send API calls to the backend. In Docker, nginx does this job.
    proxy: { '/api': 'http://localhost:4000' },
  },
  test: { environment: 'jsdom', globals: true },
});
