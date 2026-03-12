/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0D2137',
          foreground: '#ffffff',
          50:  '#e8f0f7',
          100: '#c5d8ec',
          500: '#0A84FF',
          600: '#0D2137',
          900: '#060f1a',
        },
        accent: {
          DEFAULT: '#0A84FF',
          foreground: '#ffffff',
        },
        teal: {
          DEFAULT: '#00C9A7',
          foreground: '#ffffff',
          50: '#e0faf5',
          100: '#b3f3e8',
          500: '#00C9A7',
        },
        destructive: {
          DEFAULT: '#DC3545',
          foreground: '#ffffff',
        },
        warning: {
          DEFAULT: '#FD7E14',
          foreground: '#ffffff',
        },
        success: {
          DEFAULT: '#28A745',
          foreground: '#ffffff',
        },
        border: '#e2e8f0',
        input: '#e2e8f0',
        ring: '#0A84FF',
        background: '#f8fafc',
        foreground: '#1a1a1a',
        muted: {
          DEFAULT: '#f1f5f9',
          foreground: '#64748b',
        },
        card: {
          DEFAULT: '#ffffff',
          foreground: '#1a1a1a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        lg: '0.625rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-in': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        pulse: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.5' } },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-in': 'slide-in 0.25s ease-out',
        pulse: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
      },
    },
  },
  plugins: [],
};
