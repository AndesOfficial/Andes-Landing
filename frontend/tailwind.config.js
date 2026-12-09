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
          dark: '#0859B0',
          light: '#E6F2FF',
          sky: '#EEF8FF',
          navy: '#0B2545',
          blue: '#0A6FD8',
        },
        editorial: {
          surface: '#F8F7F4',
          border: '#E8E5DF',
          ink: '#0B2545',
          muted: '#475569',
        },
      },
      boxShadow: {
        'brand-soft': '0 10px 25px -5px rgba(10, 111, 216, 0.22)',
        'soft': '0 1px 3px rgba(11, 37, 69, 0.04), 0 6px 20px -6px rgba(11, 37, 69, 0.07)',
        'card': '0 2px 6px rgba(11, 37, 69, 0.04), 0 12px 28px -10px rgba(11, 37, 69, 0.09)',
        'editorial': '0 18px 48px -16px rgba(11, 37, 69, 0.12)',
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
