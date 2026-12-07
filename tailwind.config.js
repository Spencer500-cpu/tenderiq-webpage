/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#071c2f',
        ink: '#0b1d2c',
        tide: '#17c5bb',
        lime: '#d7ed72',
        paper: '#f7f8f6',
        muted: '#647381',
      },
      boxShadow: {
        card: '0 20px 55px rgba(7, 28, 47, 0.1)',
      },
    },
  },
  plugins: [],
}
