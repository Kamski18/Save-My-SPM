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
      // One readable step above Tailwind's defaults for the named sizes.
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.125rem' }],
        sm: ['0.9375rem', { lineHeight: '1.375rem' }],
        base: ['1.0625rem', { lineHeight: '1.625rem' }],
        lg: ['1.1875rem', { lineHeight: '1.75rem' }],
      },
      colors: {
        primary: {
          DEFAULT: '#3A7BD5',
          hover: '#2F6BC4',
          50: '#EDF5FF',
          100: '#DCEBFF',
          200: '#BCD8FF',
          300: '#92BEFF',
          400: '#5D9DF2',
          500: '#3A7BD5',
          600: '#2F6BC4',
          700: '#2857A3',
          800: '#224A86',
          900: '#1B3C6E',
        },
        accent: {
          DEFAULT: '#3A7BD5',
          hover: '#2F6BC4',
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
          light: '#FFFEF7',
          dark: '#18202E',
        },
        bgapp: {
          light: '#FFFEF7',
          dark: '#101722',
        },
        // Notebook study desk: cream paper, ink navy, highlighter pastels. The
        // token names are inherited from the earlier designs so every page
        // picks up the palette without a mechanical class rewrite.
        paper: {
          DEFAULT: '#FFFEF7',
          warm: '#FFF8E4',
          deep: '#F5EDD8',
          dark: '#101722',
        },
        graphite: {
          DEFAULT: '#2B3A55',
          soft: '#4E5B78',
          muted: '#6F7B98',
        },
        rule: {
          DEFAULT: '#CFE1EC',
          dark: '#2A3A50',
        },
        navy: {
          DEFAULT: '#2B3A55',
          soft: '#3A4A68',
          line: '#526084',
        },
        school: {
          50: '#EDF5FF',
          100: '#DCEBFF',
          200: '#BCD8FF',
          300: '#92BEFF',
          400: '#5D9DF2',
          500: '#3A7BD5',
          600: '#2F6BC4',
          700: '#2857A3',
          800: '#224A86',
          900: '#1B3C6E',
          DEFAULT: '#3A7BD5',
          hover: '#2F6BC4',
          light: '#9DC4FF',
        },
        // Highlighter and sticky-note stock, for marks and margin notes.
        highlight: {
          yellow: '#FFF3B0',
          green: '#CAFFBF',
          pink: '#FFD6E0',
          blue: '#BDB2FF',
          orange: '#FFDCA2',
        },
        // Marker and crayon colours, named by what they draw.
        doodle: {
          ink: '#2B3A55',
          pencil: '#5A6A7A',
          red: '#E8554E',
          blue: '#3A7BD5',
          green: '#4CAF78',
          orange: '#F59E42',
          purple: '#9B6DFF',
        },
      },
      // The notebook's four voices, named as in the reference so the same
      // classes mean the same thing: `hand` writes the headings, `doodle` the
      // margins, `print` the labels and `sans` stays quiet for body copy.
      fontFamily: {
        serif: ['Caveat', 'cursive'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
        doodle: ['Kalam', 'cursive'],
        print: ['"Patrick Hand"', 'cursive'],
      },
      borderRadius: {
        none: '0',
        sm: '6px',
        DEFAULT: '10px',
        md: '12px',
        lg: '14px',
        xl: '16px',
        '2xl': '18px',
        '3xl': '22px',
        full: '9999px',
      },
      // Hard, unblurred offsets: a card sits on the page like a pasted note
      // rather than floating over it.
      boxShadow: {
        note: '2px 4px 0 0 rgba(43,58,85,0.12)',
        soft: '2px 3px 0 rgba(43,58,85,0.10)',
        card: '4px 6px 0 rgba(43,58,85,0.10)',
        lift: '6px 8px 0 rgba(43,58,85,0.16)',
        menu: '6px 8px 0 rgba(43,58,85,0.16)',
        stamp: '4px 4px 0 0 #2B3A55',
        'stamp-school': '4px 4px 0 0 #3A7BD5',
        'stamp-paper': '4px 4px 0 0 #CFE1EC',
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(rgba(43,58,85,0.14) 1.2px, transparent 1.2px)',
        'notebook-lines':
          'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #BFE3F0 31px, #BFE3F0 32px)',
        'grid-paper':
          'linear-gradient(#DBEAF3 1px, transparent 1px), linear-gradient(90deg, #DBEAF3 1px, transparent 1px)',
        'dot-paper': 'radial-gradient(circle, #C9D8E6 1.1px, transparent 1.1px)',
      },
      backgroundSize: {
        'dot-24': '24px 24px',
        'dot-22': '22px 22px',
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
