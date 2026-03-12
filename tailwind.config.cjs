/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0F1A',
        card: '#151A2E',
        border: '#2B3357',
        accent: '#FFD54F',
        text: '#FFFFFF'
      },
      boxShadow: {
        'glow-card': '0 0 20px rgba(255, 213, 79, 0.25)'
      }
    }
  },
  plugins: []
};

