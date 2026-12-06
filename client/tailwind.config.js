export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0A0D0B',
        sidebar: '#111513',
        surface: '#121614',
        surfaceLight: '#161B18',
        card: '#171C19',
        inputBg: '#0C100E',
        border: '#242E28',
        borderMuted: '#222B25',
        borderInput: '#26322B',
        accent: '#1DB954',
        accentHover: '#1ED760',
        textPrimary: '#EAEFEA',
        textSecondary: '#8F9E94',
        priorityHigh: '#A85A4A',
        priorityMedium: '#9E8242',
        priorityLow: '#5C6B63',
        track: '#161B18',
        vineDark: '#142419',
        vine: '#1E3826',
        moss: '#2C5237',
        mossBright: '#3D6E4B'
      },
      fontFamily: {
        brand: ['DotGothic16', 'monospace'],
        body: ['JetBrains Mono', 'monospace'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
}
