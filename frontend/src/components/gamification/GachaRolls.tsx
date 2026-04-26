import { useState } from 'react';
import { gsap } from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import clsx from 'clsx';
import type { GameStore } from '../../store/gameStore';

const rewards = [
  { icon: '🎰', text: '10 MINUTE BREAK' },
  { icon: '⭐', text: 'WATCH YOUTUBE' },
  { icon: '🎁', text: 'TREAT YOURSELF' },
  { icon: '🎮', text: 'PLAY ONE MATCH' },
];

export function GachaRolls() {
  const character = useGameStore((state: GameStore) => state.character);
  const deductXP = useGameStore((state: GameStore) => state.deductXP);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<typeof rewards[0] | null>(null);

  const roll = () => {
    if (rolling || (character.level === 0 && character.currentXp < 100)) return;
    
    // Deduct XP immediately
    deductXP(100);
    
    setRolling(true);
    setResult(null);

    const target = { val: 0 };
    gsap.to(target, {
      val: 20,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => {
        // Just for visual spinning effect if we wanted to bind it
      },
      onComplete: () => {
        setResult(rewards[Math.floor(Math.random() * rewards.length)]);
        setRolling(false);
      }
    });
  };

  return (
    <div className="glow-card p-4 bg-background-secondary border-accent/20 flex flex-col items-center justify-center relative overflow-hidden h-28">
      <h3 className="text-[10px] font-hud text-text-muted tracking-widest uppercase mb-3 text-center absolute top-4">DOPAMINE MENU</h3>
      
      <AnimatePresence mode="wait">
        {!result && !rolling && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={roll}
            disabled={character.level === 0 && character.currentXp < 100}
            className={clsx(
              "w-full h-12 border font-hud tracking-widest text-sm rounded transition-all mt-6 shadow-[0_0_15px_var(--accent-glow)]",
              (character.level === 0 && character.currentXp < 100)
                ? "border-border-base bg-background-primary/50 text-text-muted cursor-not-allowed opacity-50 shadow-none"
                : "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20 hover:scale-105 active:scale-95"
            )}
          >
            {character.level === 0 && character.currentXp < 100 ? 'INSUFFICIENT XP' : 'ROLL REWARD (100 XP)'}
          </motion.button>
        )}

        {rolling && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-hud text-2xl text-text-primary mt-6 tracking-widest animate-pulse"
          >
            🎰 ⭐ 🎁
          </motion.div>
        )}

        {result && !rolling && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            className="text-center mt-4 w-full cursor-pointer"
            onClick={() => setResult(null)}
          >
            <div className="text-3xl mb-1">{result.icon}</div>
            <div className="text-[10px] font-hud text-accent tracking-widest uppercase">{result.text}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
