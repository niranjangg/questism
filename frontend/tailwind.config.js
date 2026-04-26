/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          elevated: 'var(--bg-elevated)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          dim: 'var(--accent-dim)',
          glow: 'var(--accent-glow)',
          border: 'var(--accent-border)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        border: {
          base: 'var(--border-base)',
          accent: 'var(--border-accent)',
        }
      },
      fontFamily: {
        display: ['var(--font-display)'],
        hud: ['var(--font-hud)'],
        body: ['var(--font-body)'],
        lore: ['var(--font-lore)'],
      }
    },
  },
  plugins: [],
}
