import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // The app's own palette — see src/styles/globals.css for the actual
        // hex values and the reasoning behind them. This is the *primary*
        // visual identity: a dark, astrophotography-inspired theme rather
        // than a blind mirror of the user's Telegram theme.
        space: {
          void: 'var(--space-void)', // page background
          deep: 'var(--space-deep)', // card / elevated surface
          line: 'var(--space-line)', // hairline borders, dividers
        },
        star: {
          DEFAULT: 'var(--star-white)', // primary text
          dim: 'var(--star-dim)', // secondary / hint text
        },
        nebula: {
          warm: 'var(--nebula-warm)', // primary accent — Hα amber
          cool: 'var(--nebula-cool)', // secondary accent — OIII teal
        },
        danger: 'var(--app-danger)',

        // Telegram's live theme variables. Used sparingly (see lib/theme.ts)
        // for native-feeling chrome — e.g. matching the system header bar —
        // rather than as the app's day-to-day palette. Each falls back to
        // the matching space token when running outside Telegram.
        tg: {
          bg: 'var(--tg-theme-bg-color, var(--space-void))',
          text: 'var(--tg-theme-text-color, var(--star-white))',
          hint: 'var(--tg-theme-hint-color, var(--star-dim))',
          link: 'var(--tg-theme-link-color, var(--nebula-cool))',
          button: 'var(--tg-theme-button-color, var(--nebula-warm))',
          'button-text': 'var(--tg-theme-button-text-color, var(--space-void))',
        },
      },
      fontFamily: {
        // Headings only — see globals.css. A characterful serif nods to
        // vintage star-atlas typography instead of a generic tech sans.
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        // Body copy — optimized for small-screen legibility.
        body: ['"IBM Plex Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        // Timestamps, coordinates, log tags — reads like instrument output.
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      animation: {
        twinkle: 'twinkle 4s ease-in-out infinite',
        'fade-in': 'fade-in 0.4s ease-out both',
        'fade-in-up': 'fade-in-up 0.4s ease-out both',
        'constellation-fade': 'constellation-fade 14s ease-in-out infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.25' },
          '50%': { opacity: '1' },
        },
        'constellation-fade': {
          '0%, 100%': { opacity: '0.05' },
          '50%': { opacity: '0.22' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
