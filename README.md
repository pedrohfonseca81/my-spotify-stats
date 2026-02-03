# 🎧 My Spotify Stats

> **Visualize suas estatísticas do Spotify de uma forma incrível!** 🚀✨

![Spotify Stats](https://img.shields.io/badge/Spotify-1DB954?style=for-the-badge&logo=spotify&logoColor=white) ![Nuxt](https://img.shields.io/badge/Nuxt-002E3B?style=for-the-badge&logo=nuxtdotjs&logoColor=#00DC82) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

Uma aplicação **Nuxt 3** super rápida e estilosa para você explorar seus hábitos musicais! 🎵📊

---

## 🔥 Features Incríveis

### 🌟 Visão Geral
- **Login Seguro**: Autenticação direta com o Spotify OAuth. 🔒
- **Top Tracks & Artists**: Descubra quem domina seus ouvidos! 🎤🎻
- **Playlists Mágicas**: Acesse e controle suas playlists favoritas. 📜✨

### 🚀 Funcionalidades Especiais
- **⏰ Máquina do Tempo**: Viaje pelos seus dados de 4 semanas, 6 meses ou de todos os tempos!
- **⚡ Energy Stats**: Veja gráficos vibrantes sobre a energia e vibe das suas músicas. 📈
- **🎹 Mini Player Integrado**: Controle a música sem sair da página. Play, pause, skip e volume! 🎚️
- **📥 Stats Card**: Gere um card lindo e compartilhável com seu resumo musical! 📸

---

## 🛠️ Tecnologias Usadas

- [Nuxt 3](https://nuxt.com) - O Fullstack Framework incrível para Vue
- [Vue 3](https://vuejs.org) - A biblioteca Progressiva
- [TailwindCSS](https://tailwindcss.com) - Para aquele estilo *premium* 💅
- [Spotify Web API](https://developer.spotify.com/documentation/web-api/) - Onde a mágica acontece
- [Spotify Web Playback SDK](https://developer.spotify.com/documentation/web-playback-sdk/) - Para tocar música no browser 🎧

---

## 🚀 Como Rodar

1. **Clone o repositório**
   ```bash
   git clone https://github.com/seu-usuario/my-spotify-stats.git
   cd my-spotify-stats
   ```

2. **Instale as dependências**
   ```bash
   pnpm install
   # ou npm install
   ```

3. **Configure as variáveis de ambiente**
   Crie um arquivo `.env` na raiz:
   ```env
   SPOTIFY_CLIENT_ID=seu_client_id
   SPOTIFY_CLIENT_SECRET=seu_client_secret
   SPOTIFY_REDIRECT_URI=http://localhost:3000/api/callback
   ```

4. **Rode o servidor de desenvolvimento**
   ```bash
   pnpm dev
   # ou npm run dev
   ```

5. **Acesse** `http://localhost:3000` e divirta-se! 🎉

---