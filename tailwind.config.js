/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        concierge: {
          navy: '#0C1322',
          navyLight: '#131C30',
          navyCard: '#111A2C',
          cream: '#F5F1E3',
          creamLight: '#FAF8F0',
          creamDark: '#EAE3D2',
          gold: '#D4AF37',
          goldHover: '#C29F2D',
          goldLight: '#F7E7A9',
          muted: '#8A95A5',
          border: '#232E42'
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        editorial: ['"Instrument Serif"', '"Playfair Display"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'concierge': '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 15px rgba(212, 175, 55, 0.05)',
        'cream-card': '0 12px 30px rgba(0, 0, 0, 0.25), 0 2px 8px rgba(0, 0, 0, 0.1)',
        'gold-glow': '0 8px 25px -4px rgba(212, 175, 55, 0.4)',
      }
    },
  },
  plugins: [],
}
