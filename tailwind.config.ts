import type { Config } from 'tailwindcss';

/**
 * Light theme. White/neutral surfaces, with the Fat Burn Protocol green used
 * only for accents, actions and details. The dark `ink` greens are kept for the
 * content "poster" card gradients.
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Green accent scale (emerald-ish, reads well on white).
        mint: {
          50: '#ECFDF3',
          100: '#D1FAE0',
          200: '#A6F4C5',
          300: '#6CE9A6',
          400: '#34D27E',
          500: '#16B364', // primary action
          600: '#0E9A53',
          700: '#0A7D43',
        },
        // Dark greens — used for content poster gradients only.
        ink: {
          900: '#06140C',
          800: '#0A1F13',
          700: '#0E2719',
          600: '#123320',
          500: '#173E28',
        },
        // Light UI surfaces.
        surface: {
          DEFAULT: '#FFFFFF',
          raised: '#F3F7F4',
          muted: '#F6F9F7', // page background
          border: '#E4EAE6',
        },
        olive: {
          400: '#7E9A4C',
          500: '#5F7C34',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 8px 24px -10px rgba(22, 179, 100, 0.5)',
        card: '0 1px 2px rgba(16,24,40,0.04), 0 12px 28px -16px rgba(16,24,40,0.18)',
        nav: '0 -6px 24px -12px rgba(16,24,40,0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
