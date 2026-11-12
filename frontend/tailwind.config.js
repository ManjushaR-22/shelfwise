/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0a1128',
          800: '#101f42',
          700: '#1c3166',
          600: '#27468f',
          500: '#3a61ba',
          100: '#e6edfb',
          50: '#f2f6fd',
        },
        brand: {
          primary: '#1d4ed8',
          accent: '#0284c7',
          light: '#e0f2fe',
        }
      }
    },
  },
  plugins: [],
}
