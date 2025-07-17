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
      animation: {
        drop: 'drop 2.5s linear forwards',
        'fade-in-out': 'fade-in-out 1s ease-out forwards',
        'screen-shake': 'screen-shake 0.5s ease-out forwards',
      },
      keyframes: {
        drop: {
          to: { transform: 'translateY(calc(100vh + 25vw))' },
        },
        'fade-in-out': {
          '0%': { opacity: 0, transform: 'scale(1)' },
          '20%': { opacity: 1, transform: 'scale(1.02)' },
          '80%': { opacity: 1, transform: 'scale(1.02)' },
          '100%': { opacity: 0, transform: 'scale(1)' },
        },
        'screen-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
      },
    },
  },
  plugins: [],
} 