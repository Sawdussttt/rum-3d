/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        shell: {
          950: '#0d0b09',
          900: '#12100d',
          850: '#17130f',
          800: '#1c1713',
          750: '#221c17',
          700: '#2a231d',
          600: '#3a2f26',
          500: '#4d3f33',
        },
        cream: {
          50: '#faf4ea',
          100: '#f2e8d8',
          200: '#e2d3bd',
        },
        muted: '#a3907b',
        ember: {
          300: '#f2c690',
          400: '#e5ab6e',
          500: '#d5914f',
          600: '#b87334',
        },
        moss: '#8ba888',
      },
      fontFamily: {
        display: ['"Iowan Old Style"', 'Palatino', 'Georgia', 'ui-serif', 'serif'],
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Inter',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        panel: '0 24px 60px -20px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,240,220,0.045)',
        glow: '0 0 0 1px rgba(229,171,110,0.35), 0 0 24px -4px rgba(229,171,110,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.24s ease-out both',
        'soft-pulse': 'soft-pulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
