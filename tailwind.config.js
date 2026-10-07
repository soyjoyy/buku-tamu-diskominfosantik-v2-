/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        kominfo: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981', // Emerald 500
          600: '#059669', // Emerald 600
          700: '#047857', // Emerald 700
          800: '#065f46', // Emerald 800
          900: '#064e3b', // Emerald 900
          950: '#022c22', // Emerald 950
        },
        navy: {
          800: '#113a29', // Dark green slate
          900: '#09271a',
          950: '#04150e',
        },
        bekasi: {
          gold: '#f59e0b', // Amber 500
          light: '#fef3c7',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.03)',
        'card': '0 10px 25px -5px rgba(11, 59, 108, 0.08), 0 8px 10px -6px rgba(11, 59, 108, 0.04)',
        'glow': '0 0 20px rgba(12, 130, 226, 0.25)',
      }
    },
  },
  plugins: [],
}
