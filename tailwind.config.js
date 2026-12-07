/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F1F2FE',
          100: '#E7E9FE',
          200: '#D3D6FD',
          300: '#B4B9FB',
          400: '#8E93F7',
          500: '#6B6FF2',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#2E2A80',
        },
        ink: {
          900: '#171A26',
          700: '#3D4256',
          500: '#6B7186',
          400: '#8A8FA3',
          300: '#A9AEC0',
        },
        canvas: '#F6F7FB',
        line: '#EDEFF6',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Cairo', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,26,38,0.04), 0 8px 24px -12px rgba(23,26,38,0.10)',
        pop: '0 24px 60px -20px rgba(23,26,38,0.25)',
      },
      borderRadius: { xl2: '18px' },
    },
  },
  plugins: [],
}
