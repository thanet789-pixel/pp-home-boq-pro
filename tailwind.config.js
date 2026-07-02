/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F172A', // Slate 900
          dark: '#020617',
        },
        secondary: {
          DEFAULT: '#1E293B', // Slate 800
          light: '#334155',
        },
        accent: {
          DEFAULT: '#D4AF37', // Luxury Gold
          light: '#E5C158',
          dark: '#AA8513',
        },
        background: {
          DEFAULT: '#F8FAFC',
          dark: '#0B0F19',
        },
        card: {
          DEFAULT: '#FFFFFF',
          dark: '#151F32',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
      },
      borderRadius: {
        'lg': '16px',
      },
      fontFamily: {
        sans: ['Inter', 'Prompt', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(15, 23, 42, 0.08)',
        'luxury': '0 10px 40px -10px rgba(212, 175, 55, 0.15)',
      }
    },
  },
  plugins: [],
}
