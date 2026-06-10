/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#060B14',
          900: '#0D1117',
          800: '#161B22',
          700: '#21262D',
          600: '#30363D',
          500: '#484F58',
        },
        cyan: { DEFAULT: '#39D5FF', dim: '#1A8FA8' },
        violet: { DEFAULT: '#BC8CFF', dim: '#7B5EA7' },
        emerald: { DEFAULT: '#3FB950', dim: '#1F5C28' },
        amber: { DEFAULT: '#E3B341', dim: '#8B6B1A' },
        coral: { DEFAULT: '#F78166', dim: '#8B3A2A' },
        ice: '#E6EDF3',
        muted: '#8B949E',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'pulse-dot': 'pulseDot 1.5s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
        glow: { from: { boxShadow: '0 0 8px rgba(57,213,255,0.3)' }, to: { boxShadow: '0 0 20px rgba(57,213,255,0.6)' } },
      },
    },
  },
  plugins: [],
};
