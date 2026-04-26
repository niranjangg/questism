# 🖥️ Questism Dashboard - Frontend

The React frontend for the *Questism System Dashboard*. Built with a high-performance HUD aesthetic using modern web technologies.

## 📱 Features

- **⚡ Blazing Fast**: Powered by Vite and React 19.
- **✨ Animated HUD**: Fully animated using [Framer Motion](https://framer.com/motion) and [GSAP](https://gsap.com).
- **📉 Live Stats**: Real-time attribute tracking and "Daily Log" charts.
- **🛡️ Rank-Based Quests**: Task categorization by S-E ranks.
- **🎨 Custom Styling**: Tailored "System" typography and neon-glassmorphism.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/), [GSAP](https://greensock.com/gsap/)
- **Charts**: [Recharts](https://recharts.org/)

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## 📁 Directory Structure

- `src/components`: UI components (HUD, Stats, Quests).
- `src/store`: Zustand state management for gameplay and user data.
- `src/types`: TypeScript definitions for the system.
- `src/index.css`: Global "System" styling and HUD variables.

## 🎨 Theme Configuration

The project uses a custom theme defined in `tailwind.config.js` and `index.css`:
- **Primary Color**: `Questism Blue` (#00d2ff or similar neon accents).
- **Typography**: "System" font style (Inter/Outfit with custom spacing).
- **Glassmorphism**: HUD-style semi-transparent panels.

---

*"System: Daily Quest [Getting Stronger] is now active."*

