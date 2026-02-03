import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from 'node:url';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: [
    fileURLToPath(new URL('./app/assets/css/main.css', import.meta.url)),
  ],

  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/icon',
    '@nuxt/fonts',
    'shadcn-nuxt',
    'nuxt-auth-utils',
  ],

  shadcn: {
    prefix: 'cn',
    componentDir: './app/components/ui'
  },

  runtimeConfig: {
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: process.env.SPOTIFY_REDIRECT_URI
  },

  vite: {
    plugins: [tailwindcss()],
  },
})