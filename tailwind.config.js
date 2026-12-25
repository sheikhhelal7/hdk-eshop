/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#041A11',
          900: '#072A1C',
          800: '#0B2E1E',
          700: '#0F422D',
          600: '#145A3E',
        },
        amberbrand: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#EA580C',
          700: '#C2410C',
        },
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', '"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
