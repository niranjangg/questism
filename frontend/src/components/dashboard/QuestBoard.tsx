import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useGameStore } from '../../store/gameStore';
import type { Quest } from '../../types/game';
import { Plus, X, Trash2, Sunrise } from 'lucide-react';
import clsx from 'clsx';

function QuestItem({ quest }: { quest: Quest }) {
  const { toggleQuestCompletion, deleteQuest } = useGameStore();

  const handleToggle = () => {
    toggleQuestCompletion(quest.id);
  };
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteQuest(quest.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      className={clsx(
        "quest-item flex flex-col p-3 rounded-lg border transition-all duration-300 gap-3 group relative",
        quest.completed 
          ? "bg-background-elevated/30 border-border-base opacity-50 grayscale" 
          : "bg-background-elevated border-accent/20 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-accent hover:shadow-[0_0_15px_var(--accent-glow)]"
      )}
    >
      <div className="flex items-start space-x-3">
        <input 
          type="checkbox" 
          checked={quest.completed} 
          onChange={handleToggle}
          className="custom-checkbox flex-shrink-0 mt-0.5"
        />
        <span className={clsx(
          "font-hud text-sm transition-all duration-300 leading-tight uppercase tracking-widest flex items-center",
          quest.completed ? "text-text-muted line-through" : "text-text-primary"
        )}>
          <span className="mr-2 opacity-50">-</span>
          {quest.title}
          {!quest.completed && (
            <span className="ml-2 text-[10px] text-accent/50 group-hover:text-accent font-hud">
              [0/1]
            </span>
          )}
          {quest.completed && (
            <span className="ml-2 text-[10px] text-accent font-hud">
              [1/1]
            </span>
          )}
        </span>
        <button 
          onClick={handleDelete}
          className="p-1 rounded bg-background-elevated hover:bg-red-900/30 text-text-muted hover:text-red-400 opacity-40 hover:opacity-100 transition-all border border-border-base ml-auto hover:scale-110"
          title="Delete Quest"
        >
          <Trash2 size={12} />
        </button>
      </div>
      
      <div className="flex space-x-2 ml-8 flex-wrap gap-y-2">
        {quest.tags.map((tag, i) => (
          <span 
            key={i} 
            className="text-[9px] font-hud px-2 py-0.5 rounded bg-background-secondary border border-border-base text-accent tracking-widest uppercase"
          >
            + {tag.label}
          </span>
        ))}
        {!quest.completed && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-[9px] font-hud text-yellow-500 tracking-widest uppercase">
              {quest.coinReward || 0} COINS
            </span>
            <span className="text-[9px] font-hud text-text-muted tracking-widest">
              {quest.xpReward || 10} XP
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function QuestBoard() {
  const quests = useGameStore(state => state.quests);
  const addQuest = useGameStore(state => state.addQuest);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCoins, setNewCoins] = useState(5);
  const [selectedStat, setSelectedStat] = useState<Quest['tags'][0]['stat']>('core');

  const statsList: Quest['tags'][0]['stat'][] = ['physical', 'psyche', 'intellect', 'craft', 'spiritual', 'core'];

  useEffect(() => {
    // GSAP Stagger Reveal
    gsap.fromTo('.quest-item',
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out', delay: 0.2 }
    );
  }, []);

  const morningQuests = quests.filter(q => q.section === 'morning');

  return (
    <div className="glow-card p-4 h-full flex flex-col bg-background-secondary relative overflow-hidden min-h-[350px]">
      <div className="mb-2 flex items-center justify-between border-b border-border-base pb-2 relative z-10">
        <div className="flex items-center">
          <h3 className="text-lg font-display text-text-primary tracking-wider flex items-center uppercase">
            <Sunrise size={18} className="text-accent mr-3" /> DAILIES
          </h3>
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsAdding(true);
            }}
            className="ml-4 p-1.5 rounded-full text-accent hover:bg-accent/10 transition-all border border-accent/20 bg-background-elevated/50 flex items-center justify-center mr-2 cursor-pointer pointer-events-auto"
            title="Add New Quest"
          >
            <Plus size={14} />
          </button>
        </div>
        <span className="text-[10px] font-hud text-text-muted tracking-widest bg-background-elevated px-2 py-1 rounded">
          {morningQuests.length > 0 ? morningQuests.filter(q => q.completed).length : 0} / {morningQuests.length}
        </span>
      </div>

      <div 
        ref={containerRef} 
        className="space-y-3 flex-1 overflow-y-auto pr-2 max-h-[350px] custom-scrollbar"
        data-lenis-prevent
      >
        <AnimatePresence>
          {isAdding && (
            <motion.div
              key="add-quest-form"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-background-elevated border border-accent/50 p-4 rounded-lg flex flex-col space-y-3 mb-3 shadow-[0_0_15px_var(--accent-glow)]"
            >
              <div className="flex items-center space-x-3">
                <input
                  autoFocus
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter' && newTitle.trim()) {
                      await addQuest(newTitle, 'morning', selectedStat, 10, 1, newCoins);
                      setNewTitle('');
                      setNewCoins(5);
                      setIsAdding(false);
                    } else if (e.key === 'Escape') {
                      setIsAdding(false);
                      setNewTitle('');
                      setNewCoins(5);
                    }
                  }}
                  placeholder="Name your quest..."
                  className="bg-transparent border-none outline-none text-text-primary font-hud text-xs flex-1 placeholder:text-text-muted uppercase tracking-wider"
                />
                <div className="flex items-center space-x-2 border-l border-border-base pl-3">
                  <span className="text-[10px] font-hud text-text-muted uppercase tracking-widest">Coins:</span>
                  <input
                    type="number"
                    value={newCoins}
                    onChange={(e) => setNewCoins(parseInt(e.target.value) || 0)}
                    className="bg-transparent border-none outline-none text-yellow-500 font-hud text-xs w-10 text-center"
                  />
                </div>
                <button onClick={() => setIsAdding(false)} className="text-text-muted hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-border-base/50">
                {statsList.map((stat) => (
                  <button
                    key={stat}
                    onClick={() => setSelectedStat(stat)}
                    className={clsx(
                      "text-[8px] font-hud px-2 py-1 rounded transition-all uppercase tracking-tighter sm:tracking-widest",
                      selectedStat === stat 
                        ? "bg-accent text-background-primary shadow-[0_0_8px_var(--accent-glow)] scale-105" 
                        : "bg-background-secondary text-text-muted border border-border-base hover:border-accent/40"
                    )}
                  >
                    {stat}
                  </button>
                ))}
              </div>

              <button 
                disabled={!newTitle.trim()}
                onClick={async () => {
                  if (newTitle.trim()) {
                    await addQuest(newTitle, 'morning', selectedStat, 10, 1, newCoins);
                    setNewTitle('');
                    setNewCoins(5);
                    setIsAdding(false);
                  }
                }}
                className="w-full bg-accent/10 border border-accent/30 text-accent font-hud text-[10px] py-1.5 rounded hover:bg-accent hover:text-background-primary transition-all uppercase tracking-widest disabled:opacity-30 disabled:pointer-events-none"
              >
                Confirm Quest
              </button>
            </motion.div>
          )}
          {morningQuests.map(quest => (
            <motion.div key={quest.id} layout>
              <QuestItem quest={quest} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
