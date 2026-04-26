import { useEffect } from 'react';
import { gsap } from 'gsap';
import { useGameStore } from '../../store/gameStore';

export function StatsPanel() {
  const stats = useGameStore(state => state.stats);

  const statList = [
    { label: 'PHYSICAL', value: stats.physical || 0 },
    { label: 'PSYCHE', value: stats.psyche || 0 },
    { label: 'INTELLECT', value: stats.intellect || 0 },
    { label: 'CRAFT', value: stats.craft || 0 },
    { label: 'SPIRITUAL', value: stats.spiritual || 0 },
    { label: 'CORE', value: stats.core || 0 },
  ];

  const total = statList.reduce((acc, curr) => acc + curr.value, 0);

  useEffect(() => {
    gsap.fromTo('.stat-item-bar',
      { scaleX: 0 },
      { scaleX: 1, duration: 1, stagger: 0.1, ease: 'power2.out', transformOrigin: 'left' }
    );
  }, [stats]);

  return (
    <div className="glow-card p-4 h-full flex flex-col bg-background-secondary relative border-border-base">
      <h3 className="text-[11px] font-hud tracking-widest uppercase mb-3 text-text-muted border-b border-border-base pb-1">ATTRIBUTES</h3>
      
      <div className="space-y-1.5 flex-1">
        {statList.map(stat => (
          <div key={stat.label} className="group cursor-default">
            <div className="flex justify-between text-xs font-hud text-text-secondary mb-1 transition-colors group-hover:text-accent">
              <span className="tracking-widest">{stat.label}</span>
              <span>{stat.value}</span>
            </div>
            <div className="h-1 w-full bg-background-elevated overflow-hidden border border-background-elevated">
              <div 
                className="stat-item-bar h-full bg-accent opacity-50 group-hover:opacity-100 transition-opacity shadow-[0_0_10px_var(--accent-glow)]"
                style={{ width: `${Math.min(100, (stat.value / 600) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-2 border-t border-border-base flex justify-between items-center bg-background-primary/30 p-1.5 rounded">
        <span className="text-[10px] font-hud text-text-muted tracking-widest">SUM TOTAL</span>
        <span className="text-lg font-hud text-accent tracking-widest shadow-accent">{total}</span>
      </div>
    </div>
  );
}
