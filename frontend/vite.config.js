import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Lee las variables del archivo .env y las deja disponibles en la app.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      'process.env.API_URL': JSON.stringify(env.API_URL),
      'process.env.PAYMENT_API_URL': JSON.stringify(env.PAYMENT_API_URL),
      'process.env.PAYMENT_PUBLIC_KEY': JSON.stringify(env.PAYMENT_PUBLIC_KEY),
    },
  };
});
