/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#0A6FD8',
          bright: '#1E8FF0',
          dark: '#0A5FC4',
          light: '#E6F2FF',
          sky: '#EEF8FF',
          navy: '#1E3A5F',
          blue: '#0A6FD8',
        },
      },
      boxShadow: {
        'brand-soft': '0 10px 25px -5px rgba(10, 111, 216, 0.22)',
        'soft': '0 2px 8px rgba(10, 111, 216, 0.06), 0 4px 16px -4px rgba(15, 23, 42, 0.05)',
        'card': '0 2px 6px rgba(10, 111, 216, 0.05), 0 10px 24px -8px rgba(15, 23, 42, 0.08)',
      },
      animation: {
        shine: "shine 1s forwards",
      },
      keyframes: {
        shine: {
          "100%": { left: "125%" },
        },
      },
    },
  },
  plugins: [],
};
