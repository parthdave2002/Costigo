/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#12263F', soft: '#4A5B72' },
        lagoon: { DEFAULT: '#0F7C77', dark: '#0A5C58', tint: '#DDF0EE' },
        marigold: { DEFAULT: '#F5B335', dark: '#DB9712', tint: '#FDF0D2' },
        coral: { DEFAULT: '#E8604C', tint: '#FCE3DF' },
        mist: '#EFF4F3',
        line: '#D5DFDE',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
