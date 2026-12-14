export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  app: {
    head: {
      title: 'Send Him GTA Missions',
      link: [
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600&display=swap'
        }
      ]
    }
  },
  css: ['maplibre-gl/dist/maplibre-gl.css', '~/assets/main.css']
})
