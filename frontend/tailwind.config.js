/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  // Touch devices should get :active feedback, not a fake hover that sticks
  // after the finger lifts.
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1D4ED8',
          hover: '#173FB0',
          50: '#EDF2FF',
          100: '#DCE6FF',
          200: '#BCCDFF',
          300: '#92AEFF',
          400: '#5D83F2',
          500: '#2F5FDD',
          600: '#1D4ED8',
          700: '#173FB0',
          800: '#14358C',
          900: '#102B6E',
        },
        accent: {
          DEFAULT: '#1D4ED8',
          hover: '#173FB0',
        },
        ink: {
          50: '#F9F5EC',
          100: '#F2EBDE',
          200: '#E4D9C7',
          300: '#CFC0A8',
          400: '#A7957B',
          500: '#7A6B56',
          600: '#5B4F3F',
          700: '#3E473F',
          800: '#27322F',
          900: '#14202B',
          950: '#0C1419',
        },
        surface: {
          light: '#FBF7EF',
          dark: '#151B1F',
        },
        bgapp: {
          light: '#F6F0E4',
          dark: '#0F1418',
        },
        // Editorial study desk: warm paper, ink navy, a single cobalt accent.
        // The token names are inherited from the earlier design so every page
        // picks up the new palette without a mechanical class rewrite.
        paper: {
          DEFAULT: '#F6F0E4',
          warm: '#EFE5D3',
          deep: '#E4D6BF',
          dark: '#0F1418',
        },
        graphite: {
          DEFAULT: '#14202B',
          soft: '#3E4A4F',
          muted: '#5F6B66',
        },
        rule: {
          DEFAULT: '#D9CCB7',
          dark: '#2C3436',
        },
        navy: {
          DEFAULT: '#0E1A22',
          soft: '#152731',
          line: '#33434A',
        },
        school: {
          50: '#EDF2FF',
          100: '#DCE6FF',
          200: '#BCCDFF',
          300: '#92AEFF',
          400: '#5D83F2',
          500: '#2F5FDD',
          600: '#1D4ED8',
          700: '#173FB0',
          800: '#14358C',
          900: '#102B6E',
          DEFAULT: '#1D4ED8',
          hover: '#173FB0',
          light: '#9DB8FF',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        none: '0',
        sm: '2px',
        DEFAULT: '2px',
        md: '3px',
        lg: '4px',
        xl: '5px',
        '2xl': '6px',
        '3xl': '8px',
        full: '9999px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,32,43,0.05), 0 1px 3px rgba(20,32,43,0.04)',
        card: '0 1px 2px rgba(20,32,43,0.04), 0 18px 36px -30px rgba(20,32,43,0.35)',
        lift: '0 18px 44px -28px rgba(20,32,43,0.38)',
        menu: '0 22px 50px -24px rgba(14,26,34,0.28), 0 2px 8px rgba(14,26,34,0.08)',
        stamp: '4px 4px 0 0 #14202B',
        'stamp-school': '4px 4px 0 0 #1D4ED8',
        'stamp-paper': '4px 4px 0 0 #D9CCB7',
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(rgba(29,78,216,0.16) 1.5px, transparent 1.5px)',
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
