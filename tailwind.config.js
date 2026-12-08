/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gallery: {
          bg: '#0F1115',
          card: '#181B22',
          border: '#272C36',
          text: '#F5F7FA',
          muted: '#9AA3B2',
          accent: '#F59E0B',
          violet: '#A78BFA',
        }
      }
    },
  },
  plugins: [],
}