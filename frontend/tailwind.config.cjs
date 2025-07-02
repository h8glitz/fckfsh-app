/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'gill-light': ['gill-light', 'sans-serif'],
        'gill-semibold': ['gill-semibold', 'sans-serif'],
        'gill-bold': ['gill-bold', 'sans-serif'],
        'gill-condensed-black': ['gill-condensed-black', 'sans-serif'],
      },
    },
  },
  plugins: [],
} 