/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        card: v('card'),
        soft: v('soft'),
        ink: v('ink'),
        muted: v('muted'),
        primary: v('primary'),
        'primary-soft': v('primary-soft'),
        warn: v('warn'),
        late: v('late'),
      },
      fontFamily: { sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'] },
      borderRadius: { '2xl': '1rem', '3xl': '1.25rem' },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.04)',
        sheet: '0 -8px 30px rgba(0,0,0,0.08)',
        fab: '0 6px 20px rgba(63,125,116,0.30)',
      },
      spacing: { screen: '20px' },
    },
  },
  plugins: [],
};
