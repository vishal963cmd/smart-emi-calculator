import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/actuator(?=\/|$)/, '/actuator'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 15000,
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/App.tsx', 'src/hooks/useEmiCalculation.ts', 'src/services/emiService.ts', 'src/utils/formatting.ts', 'src/utils/validation.ts', 'src/components/emi/PaymentBreakdown.tsx'],
    },
  },
});
