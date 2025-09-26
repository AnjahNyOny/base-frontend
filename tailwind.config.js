module.exports = {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
    // './node_modules/flowbite/**/*.js'
  ],
  darkMode: 'class',
theme: {
    extend: {
      fontFamily: {
        // Roboto par défaut
        sans: [
          'Roboto',
          'system-ui', '-apple-system', 'Segoe UI', 'Helvetica Neue', 'Arial',
          'Noto Sans', 'sans-serif', 'Apple Color Emoji', 'Segoe UI Emoji'
        ],
        // Montserrat pour les titres
        heading: [
          'Montserrat',
          'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI',
          'Helvetica Neue', 'Arial', 'Noto Sans', 'sans-serif'
        ],
        // Ubuntu en opt-in (accents UI)
        alt: [
          'Ubuntu',
          'system-ui', '-apple-system', 'Segoe UI', 'Roboto',
          'Helvetica Neue', 'Arial', 'sans-serif'
        ],
      },
      colors: {
        'brand': {
          50:  '#eef5ff',
          100: '#dbeaff',
          200: '#bcd5ff',
          300: '#8eb6ff',
          400: '#5e93ff',
          500: '#2f6fff',      // bleu principal
          600: '#2156d6',
          700: '#1b46ab',
          800: '#173a8a',
          900: '#142f6f',
        },
        'ink': {
          50:  '#f7f8fa',
          100: '#f1f3f5',
          200: '#e6e9ee',
          300: '#cfd6e0',
          400: '#9aa7b7',
          500: '#667385',
          600: '#495567',
          700: '#354055',
          800: '#222c3e',
          900: '#111827',
        }
      },
      boxShadow: {
        card: '0 8px 24px rgba(16, 24, 40, 0.08)',
        soft: '0 2px 10px rgba(16,24,40,0.06)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.25rem',
          lg: '2rem',
          xl: '2.5rem',
          '2xl': '3rem',
        },
      },
    }
  },
  plugins: [
    // require('flowbite')
  ],
}
