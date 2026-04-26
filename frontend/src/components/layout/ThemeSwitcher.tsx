import { useGameStore } from '../../store/gameStore';
import { Palette } from 'lucide-react';

export function ThemeSwitcher() {
  const { theme, setTheme } = useGameStore();
  
  const themes = ['green', 'red', 'blue', 'pink'] as const;

  const cycleTheme = () => {
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const nextTheme = themes[nextIndex];
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  return (
    <button 
      onClick={cycleTheme}
      className="p-2 glow-card flex items-center justify-center text-text-secondary hover:text-accent transition-colors"
      title={`Current theme: ${theme}`}
    >
      <Palette size={20} />
    </button>
  );
}
