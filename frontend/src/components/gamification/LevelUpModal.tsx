import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useGameStore } from '../../store/gameStore';

export function LevelUpModal() {
  const { level, rank } = useGameStore(state => state.character);
  const isInitialized = useGameStore(state => state.isInitialized);
  const [prevLevel, setPrevLevel] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const [isLevelUp, setIsLevelUp] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only show modal if the store has already been initialized (prevents firing on initial load)
    // and if there's an actual change in level (up or down).
    if (isInitialized && prevLevel !== null && level !== prevLevel) {
      setIsLevelUp(level > prevLevel);
      setShow(true);
      // Particle explosion
      setTimeout(() => {
        if (!containerRef.current) return;
        const colors = level > prevLevel 
          ? ['var(--accent)', 'var(--accent-dim)', '#ffffff']
          : ['#ef4444', '#7f1d1d', '#ffffff']; // Red colors for level down
        for (let i = 0; i < 50; i++) {
          const particle = document.createElement('div');
          particle.className = 'absolute w-3 h-3 rounded-full pointer-events-none z-50';
          particle.style.background = colors[Math.floor(Math.random() * colors.length)];
          particle.style.boxShadow = `0 0 15px ${particle.style.background}`;
          particle.style.left = '50%';
          particle.style.top = '50%';
          containerRef.current.appendChild(particle);

          gsap.to(particle, {
            x: `random(-400, 400)`,
            y: `random(-400, 400)`,
            rotation: `random(-180, 180)`,
            opacity: 0,
            scale: `random(0.5, 2)`,
            duration: 1 + Math.random() * 1.5,
            ease: "power2.out",
            onComplete: () => particle.remove()
          });
        }
      }, 100);
    }
    
    // Once store is initialized, keep track of the current level
    if (isInitialized) {
      setPrevLevel(level);
    }
  }, [level, prevLevel, isInitialized]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-sm cursor-pointer"
          onClick={() => setShow(false)}
          ref={containerRef}
        >
          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 1.1, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="text-center relative z-10 space-y-6"
          >
            <h2 className={`text-6xl md:text-8xl font-display tracking-widest scale-y-150 uppercase animate-pulse ${isLevelUp ? 'text-accent drop-shadow-[0_0_30px_var(--accent-glow)]' : 'text-red-500 drop-shadow-[0_0_30px_rgba(239,68,68,0.5)]'}`}>
              {isLevelUp ? 'LEVEL UP!' : 'LEVEL DOWN'}
            </h2>
            <div className="flex flex-col items-center space-y-2 mt-8">
              <span className="text-sm font-hud text-text-muted tracking-widest uppercase">
                {isLevelUp ? 'NEW STATUS ACHIEVED' : 'STATUS PENALTY APPLIED'}
              </span>
              <div className="flex items-center space-x-4 text-2xl font-hud">
                <span className="text-text-primary">LEVEL {level}</span>
                <span className={isLevelUp ? 'text-accent' : 'text-red-500'}>•</span>
                <span className={`${isLevelUp ? 'text-accent decoration-accent/50' : 'text-red-500 decoration-red-500/50'} underline underline-offset-8`}>{rank}-RANK</span>
              </div>
            </div>
            
            <p className="mt-12 text-xs font-lore text-text-secondary italic animate-bounce opacity-50">
              Click anywhere to continue
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
