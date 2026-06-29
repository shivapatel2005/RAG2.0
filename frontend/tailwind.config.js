/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Maroon/crimson + gold — common Indian engineering-college palette,
        // distinct from generic SaaS blue, used consistently as the brand pair.
        brand: {
          50: '#fdf2f3',
          100: '#fbe4e6',
          200: '#f5c4c9',
          300: '#ea96a0',
          400: '#dc6271',
          500: '#c43a4d',
          600: '#a3253a',
          700: '#841d30',
          800: '#6b1b2a',
          900: '#5c1a27',
          950: '#330a12',
        },
        gold: {
          50: '#fdfaf0',
          100: '#faf0d6',
          200: '#f3deac',
          300: '#e9c574',
          400: '#deab48',
          500: '#cc922e',
          600: '#ab7324',
          700: '#895821',
          800: '#714721',
          900: '#603c20',
        },
        ink: {
          50: '#f6f6f7',
          100: '#e2e3e6',
          200: '#c5c7cd',
          300: '#a0a3ad',
          400: '#7a7d89',
          500: '#5f626f',
          600: '#4a4c58',
          700: '#3c3e48',
          800: '#26272e',
          900: '#17171c',
          950: '#0c0c0f',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,12,10,0.04), 0 8px 24px -8px rgba(20,12,10,0.10)',
        float: '0 16px 40px -12px rgba(20,12,10,0.28)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'pulse-dot': {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: 0.4 },
          '40%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'pulse-dot': 'pulse-dot 1.4s infinite ease-in-out both',
      },
    },
  },
  plugins: [],
}
