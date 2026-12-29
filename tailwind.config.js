/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        card: 'var(--card)',
        ink: 'var(--ink)',
        sub: 'var(--sub)',
        lav: 'var(--lav)',
        soft: 'var(--soft)',
        peach: 'var(--peach)',
      },
    },
  },
  plugins: [],
};
