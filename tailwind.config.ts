import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Premium neutral palette
        ivory: {
          DEFAULT: '#FAF7F2',
          50: '#FDFCFA',
          100: '#FAF7F2',
          200: '#F5EFE3',
          300: '#EDE3D0',
        },
        stone: {
          warm: '#E8E0D5',
          light: '#D4C9B8',
          mid: '#B5A898',
          dark: '#8C7B6B',
        },
        charcoal: {
          DEFAULT: '#1A1A1A',
          soft: '#2D2D2D',
          medium: '#3D3D3D',
          light: '#5C5C5C',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light: '#D4B96A',
          dark: '#A88835',
          muted: '#C4A862',
        },
        terracotta: {
          DEFAULT: '#C4704A',
          light: '#D4896A',
          dark: '#A85535',
        },
        wine: {
          DEFAULT: '#7D3B4E',
          light: '#9D5068',
          dark: '#5C2535',
        },
        cream: '#F7F3EC',
        parchment: '#EDE8DF',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
        'hero': ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display': ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'editorial': ['clamp(1.5rem, 3vw, 2.5rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      maxWidth: {
        'reading': '68ch',
        'article': '780px',
        'wide': '1440px',
      },
      aspectRatio: {
        'editorial': '16 / 9',
        'portrait': '3 / 4',
        'hero': '21 / 9',
        'square': '1 / 1',
        'cinema': '2.35 / 1',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-down': 'slideDown 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.4s ease-out forwards',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      transitionTimingFunction: {
        'editorial': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      boxShadow: {
        'editorial': '0 1px 3px rgba(26,26,26,0.06), 0 8px 32px rgba(26,26,26,0.06)',
        'card': '0 1px 2px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.04)',
        'elevated': '0 4px 24px rgba(26,26,26,0.08), 0 1px 4px rgba(26,26,26,0.04)',
      },
      backgroundImage: {
        'shimmer-gradient': 'linear-gradient(90deg, #f0ebe4 0%, #faf7f2 50%, #f0ebe4 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
