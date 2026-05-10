/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vortex-dark': '#0a0a0a',
        'vortex-gray': '#1a1a1a',
        'vortex-neon': '#8b5cf6',
      },
    },
  },
  plugins: [],
}