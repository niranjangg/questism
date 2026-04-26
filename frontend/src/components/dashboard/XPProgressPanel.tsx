import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useGameStore } from '../../store/gameStore';
import { Plus, RotateCcw, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

export function XPProgressPanel() {
  const { character, dailyStreak, completeDailyTask, resetDailyStreak } = useGameStore();
  const xpRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAddDailyTask = () => {
    completeDailyTask();
    // Particle Burst
    if (containerRef.current) {
      for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        particle.className = 'absolute w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent-glow)] pointer-events-none z-50';
        particle.style.left = '80%';
        particle.style.top = '80%';
        containerRef.current.appendChild(particle);

        gsap.to(particle, {
          x: `random(-150, 50)`,
          y: `random(-150, 50)`,
          opacity: 0,
          scale: 0,
          duration: 0.5 + Math.random(),
          ease: "power2.out",
          onComplete: () => particle.remove()
        });
      }
    }
  };

  useEffect(() => {
    if (xpRef.current) {
      gsap.to(xpRef.current, {
        innerHTML: character.currentXp,
        duration: 0.8,
        snap: { innerHTML: 1 },
        ease: 'power1.out'
      });
    }
  }, [character.currentXp]);

  const percent = Math.min(100, (character.currentXp / character.xpToNextLevel) * 100);

  return (
    <div ref={containerRef} className="glow-card p-4 flex flex-col relative overflow-hidden bg-background-secondary gap-3">
      <div className="space-y-4 relative z-10 w-full">
        <h3 className="text-accent text-sm font-hud tracking-widest uppercase">Experience</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-hud font-bold text-text-primary" ref={xpRef}>{character.currentXp}</span>
          <span className="text-text-muted font-hud text-sm">/ {character.xpToNextLevel}</span>
        </div>
        <p className="text-text-secondary text-xs font-lore italic border-l-2 border-accent/50 pl-2">
          To reach Level {character.level + 1}, attain {character.xpToNextLevel - character.currentXp} XP.
        </p>
      </div>

      <div className="relative z-10 w-full">
        <div className="flex justify-between text-[11px] font-hud text-text-secondary mb-2 tracking-wider">
          <span>PROGRESS</span>
          <span>{Math.floor(percent)}%</span>
        </div>
        <div className="h-1.5 w-full bg-background-elevated rounded-full overflow-hidden border border-border-base relative">
          <motion.div 
            className="h-full bg-accent shadow-[0_0_10px_var(--accent-glow)] relative w-full origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: percent / 100 }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-background-primary/50 border border-border-base rounded-xl relative z-10 backdrop-blur-md group hover:border-accent/40 transition-all duration-300 shadow-inner">
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className={clsx(
              "flex items-center text-[11px] font-hud px-3 py-1.5 rounded-lg border tracking-[0.1em] transition-all duration-500",
              dailyStreak > 0 
                ? "text-accent bg-accent/10 border-accent/20 animate-pulse shadow-[0_0_15px_rgba(74,222,128,0.15)]" 
                : "text-text-muted bg-background-elevated border-border-base opacity-60"
            )}>
              <TrendingUp size={14} className="mr-2" />
              streak: {dailyStreak}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={() => {
              if (window.confirm('Reset your daily streak?')) resetDailyStreak();
            }}
            className="p-2 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all border border-transparent hover:border-red-400/20"
            title="Reset Streak"
          >
            <RotateCcw size={16} />
          </button>
          
          <button 
            onClick={handleAddDailyTask}
            disabled={(character.dailyTasksCompleted || 0) > 0}
            className={clsx(
              "relative p-2.5 rounded-xl transition-all shadow-[0_0_15px_var(--accent-glow)] group/btn transform hover:-translate-y-1 active:translate-y-0 border",
              (character.dailyTasksCompleted || 0) > 0
                ? "bg-background-elevated border-border-base text-text-muted cursor-not-allowed opacity-50 shadow-none"
                : "bg-accent/10 border-accent/40 text-accent hover:bg-accent hover:text-background-primary shadow-[0_0_15px_var(--accent-glow)]"
            )}
            title={(character.dailyTasksCompleted || 0) > 0 ? "Already claimed today" : `Claim ${(dailyStreak + 1) * 10} XP`}
          >
            <Plus size={20} />
            {(character.dailyTasksCompleted || 0) === 0 && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-background-elevated border border-accent/50 px-2 py-1 rounded text-[9px] font-hud opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap">
                +{(dailyStreak + 1) * 10} XP
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
