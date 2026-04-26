import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { AlertTriangle, Info, X, ShieldAlert } from 'lucide-react';
import clsx from 'clsx';

export function SystemNotification() {
  const systemMessage = useGameStore(state => state.systemMessage);
  const setSystemMessage = useGameStore(state => state.setSystemMessage);

  if (!systemMessage) return null;

  const Icon = systemMessage.type === 'warning' ? ShieldAlert : Info;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[2000] w-full max-w-md px-4"
      >
        <div className={clsx(
          "relative overflow-hidden rounded-2xl border backdrop-blur-xl p-4 shadow-2xl",
          systemMessage.type === 'warning' 
            ? "bg-red-500/10 border-red-500/20 text-red-200" 
            : "bg-accent/10 border-accent/20 text-accent"
        )}>
          {/* Animated Background Pulse */}
          <div className={clsx(
            "absolute inset-0 opacity-20 animate-pulse pointer-events-none",
            systemMessage.type === 'warning' ? "bg-red-500" : "bg-accent"
          )} />

          <div className="flex items-start gap-4 relative z-10">
            <div className={clsx(
              "p-2 rounded-lg shrink-0",
              systemMessage.type === 'warning' ? "bg-red-500/20 text-red-400" : "bg-accent/20 text-accent"
            )}>
              <Icon size={20} />
            </div>
            
            <div className="flex-1 pt-0.5">
              <h4 className="text-[10px] font-hud tracking-[0.2em] uppercase opacity-60 mb-1">
                System Message
              </h4>
              <p className="text-sm font-hud tracking-widest leading-relaxed">
                {systemMessage.text}
              </p>
            </div>

            <button 
              onClick={() => setSystemMessage(null)}
              className="p-1 hover:bg-white/10 rounded transition-colors opacity-60 hover:opacity-100"
            >
              <X size={16} />
            </button>
          </div>

          {/* Progress Bar Timer */}
          <motion.div 
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 6, ease: "linear" }}
            onAnimationComplete={() => setSystemMessage(null)}
            className={clsx(
              "absolute bottom-0 left-0 right-0 h-0.5 origin-left",
              systemMessage.type === 'warning' ? "bg-red-500/50" : "bg-accent/50"
            )}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
