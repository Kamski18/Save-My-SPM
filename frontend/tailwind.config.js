/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#123063',
          hover: '#1d4080',
          50: '#eef3fb',
          100: '#d6e1f3',
          200: '#a8bee2',
          300: '#7a9bd1',
          400: '#4c78c0',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#123063',
          800: '#0f2854',
          900: '#0b1c3d',
        },
        accent: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
        },
        ink: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#0B1120',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#131C2F',
        },
        bgapp: {
          light: '#F8FAFC',
          dark: '#0B1120',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.06)',
        lift: '0 10px 30px -10px rgba(18,48,99,0.25)',
      },
      backgroundImage: {
        'dot-grid':
          'radial-gradient(rgba(148,163,184,0.25) 1.5px, transparent 1.5px)',
      },
      backgroundSize: {
        'dot-24': '24px 24px',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
