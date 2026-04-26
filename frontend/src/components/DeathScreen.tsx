import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { Skull, RotateCcw, AlertTriangle } from 'lucide-react';

export function DeathScreen() {
  const energy = useGameStore(state => state.energy);
  const respawn = useGameStore(state => state.respawn);

  const isDead = energy.hp <= 0;

  return (
    <AnimatePresence>
      {isDead && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-xl"
        >
          <div className="max-w-md w-full p-8 text-center space-y-8">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="relative"
            >
              <div className="absolute inset-0 bg-red-600 blur-[80px] opacity-30 animate-pulse" />
              <Skull className="w-32 h-32 text-red-600 mx-auto relative drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]" />
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-2"
            >
              <h1 className="text-6xl font-display text-red-600 tracking-[0.2em] uppercase drop-shadow-sm">
                YOU DIED
              </h1>
              <p className="text-text-muted font-hud tracking-widest text-sm uppercase">
                The System has recorded your failure.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-red-950/20 border border-red-900/50 p-6 rounded-xl space-y-4"
            >
              <div className="flex items-center justify-center gap-3 text-red-400 font-hud text-xs uppercase tracking-tighter">
                <AlertTriangle size={16} />
                <span>Penalty Applied</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-black/40 rounded-lg border border-red-900/30">
                  <span className="block text-[10px] text-text-muted uppercase mb-1">XP Lost</span>
                  <span className="text-xl font-hud text-red-500">-100</span>
                </div>
                <div className="p-3 bg-black/40 rounded-lg border border-red-900/30">
                  <span className="block text-[10px] text-text-muted uppercase mb-1">Coins Lost</span>
                  <span className="text-xl font-hud text-red-500">ALL</span>
                </div>
              </div>
            </motion.div>

            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              whileHover={{ scale: 1.05, backgroundColor: 'rgba(220, 38, 38, 0.1)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => respawn()}
              className="group flex items-center justify-center gap-3 w-full py-4 border border-red-600 text-red-600 font-hud tracking-[0.3em] uppercase rounded-lg transition-all hover:shadow-[0_0_30px_rgba(220,38,38,0.3)]"
            >
              <RotateCcw className="w-5 h-5 group-hover:rotate-[-180deg] transition-transform duration-500" />
              Start Anew
            </motion.button>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 1.2 }}
              className="text-[10px] text-text-muted font-body italic"
            >
              "Failure is but a catalyst for the next awakening."
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
