/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          700: '#152247',
          800: '#101a38',
          900: '#0b1226',
        },
        royal: {
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
        },
        teal: {
          accent: '#14b8a6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16,26,56,0.08), 0 4px 14px rgba(16,26,56,0.06)',
      },
    },
  },
  plugins: [],
};
