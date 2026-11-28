export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0A0D0B',
        surface: '#121614',
        surfaceLight: '#181D1A',
        border: '#242E28',
        accent: '#1DB954',
        accentHover: '#1ED760',
        textPrimary: '#EAEFEA',
        textSecondary: '#8F9E94',
        priorityHigh: '#A85A4A',
        priorityMedium: '#9E8242',
        priorityLow: '#5C6B63',
        track: '#1B231E',
        vine: '#1F3B28',
        moss: '#2D5238'
      },
      fontFamily: {
        brand: ['DotGothic16', 'monospace'],
        body: ['JetBrains Mono', 'IBM Plex Mono', 'monospace']
      }
    }
  },
  plugins: []
}
