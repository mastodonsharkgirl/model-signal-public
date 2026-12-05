import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ base: process.env.MODEL_SIGNAL_BASE || '/', integrations: [react()], output: 'static', vite: { plugins: [tailwindcss()] } });
