/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#030B1A',
          900: '#061226',
          800: '#0A1B33',
          700: '#10264A',
          600: '#16335F',
        },
        electric: {
          DEFAULT: '#2563EB',
          light: '#3B82F6',
          cyan: '#06B6D4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(37, 99, 235, 0.25)',
      },
    },
  },
  plugins: [],
}
