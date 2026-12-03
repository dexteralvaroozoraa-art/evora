/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: '#650D19', 50: '#FBF1F2', 100: '#F4DEE1', 200: '#E6B9BF', 600: '#850F20', 700: '#650D19', 800: '#4E0A13', 900: '#36070D' },
        wine: '#850F20',
        gold: { DEFAULT: '#D6A84B', 50: '#FBF5E8', 100: '#F5E8C9', 600: '#B88A2E', 700: '#86631C' },
        cream: { DEFAULT: '#F5EBDD', 50: '#FCF9F4', 100: '#FAF5EE', 200: '#F5EBDD', 300: '#EADBC5' },
        forest: { DEFAULT: '#244B35', 50: '#EEF4F0', 100: '#D7E6DD', 500: '#2F8059', 600: '#2C5C41', 700: '#244B35', 800: '#1A3727' },
        beige: { DEFAULT: '#D5C4A4', 100: '#EFE7D8', 200: '#E3D6BE' },
        charcoal: { DEFAULT: '#292326', 400: '#736A6D', 500: '#5F575A', 600: '#4A4245', 700: '#363033' },
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(41,35,38,0.04), 0 4px 16px -6px rgba(41,35,38,0.08)',
        lift: '0 2px 4px rgba(41,35,38,0.05), 0 16px 32px -12px rgba(41,35,38,0.18)',
        glow: '0 0 0 4px rgba(214,168,75,0.18)',
      },
      borderRadius: { '2xl': '1.125rem', '3xl': '1.5rem' },
    },
  },
  plugins: [],
}
