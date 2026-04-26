import { useEffect } from 'react';
import { gsap } from 'gsap';
import { useGameStore } from '../../store/gameStore';
import { Heart, Smile, Crosshair, Zap } from 'lucide-react';

export function EnergyBars() {
  const energy = useGameStore(state => state.energy);

  const bars = [
    { label: 'HP', icon: Heart, value: energy.hp, color: 'bg-red-600', iconColor: 'text-red-500' },
    { label: 'MOOD', icon: Smile, value: energy.mood, color: 'bg-yellow-500', iconColor: 'text-yellow-400' },
    { label: 'CONC', icon: Crosshair, value: energy.concentration, color: 'bg-blue-600', iconColor: 'text-blue-400' },
    { label: 'MOTIV', icon: Zap, value: energy.motivation, color: 'bg-accent', iconColor: 'text-accent' },
  ];

  useEffect(() => {
    // GSAP fill animation on mount
    gsap.fromTo('.stat-bar-fill',
      { width: 0 },
      { 
        width: (_i, el) => el.dataset.value + '%', 
        duration: 1.5, 
        stagger: 0.1, 
        ease: 'power2.out', 
        delay: 0.3 
      }
    );
  }, [energy]);

  return (
    <div className="space-y-3 mt-2">
      {bars.map((bar, i) => {
        const Icon = bar.icon;
        return (
          <div key={i} className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-hud tracking-widest uppercase">
              <div className="flex items-center gap-2">
                <Icon size={12} className={`${bar.iconColor} opacity-80`} />
                <span className="text-text-secondary">{bar.label}</span>
              </div>
              <span className="text-text-muted">{bar.value}%</span>
            </div>
            <div className="h-[2px] w-full bg-background-primary overflow-hidden relative border-l border-r border-border-base/20">
               <div 
                className={`stat-bar-fill h-full ${bar.color} opacity-80`}
                style={{ filter: `drop-shadow(0 0 5px ${bar.color.includes('accent') ? 'var(--accent-glow-color)' : 'currentColor'})` }}
                data-value={bar.value}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
