import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { 
  User, 
  Trophy, 
  BarChart2, 
  Calendar, 
  Flame, 
  Target,
  Clock,
  Heart,
  Star,
  X
} from 'lucide-react';
import clsx from 'clsx';
import { useState, useEffect } from 'react';

export function Self() {
  const { 
    character, 
    energy, 
    dailyStreak, 
    stats, 
    updateCharacter, 
    updateStats,
    resetProgress 
  } = useGameStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Edit Form State
  const [editData, setEditData] = useState({
    name: character.name || '',
    username: character.username || '',
    email: character.email || '',
    avatarUrl: character.avatarUrl || '',
    stats: { ...stats }
  });

  // Sync editData when modal opens
  useEffect(() => {
    if (isEditModalOpen) {
      setEditData({
        name: character.name || '',
        username: character.username || '',
        email: character.email || '',
        avatarUrl: character.avatarUrl || '',
        stats: { ...stats }
      });
    }
  }, [isEditModalOpen, character, stats]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isEditModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isEditModalOpen]);

  // Reset State
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'stats', label: 'Stats', icon: BarChart2 },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCharacter({
        name: editData.name,
        username: editData.username.toLowerCase().replace(/\s+/g, ''),
        email: editData.email,
        avatarUrl: editData.avatarUrl
      });
      await updateStats(editData.stats);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Failed to update identity:', err);
      alert('System Error: Failed to modify identity. Check connection or unique fields.');
    }
  };

  const handleReset = () => {
    if (confirmText === 'CONFIRM') {
      resetProgress();
      setIsEditModalOpen(false);
      setShowResetConfirm(false);
      setConfirmText('');
      window.location.href = '/'; // Go back to dashboard after reset
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-6 pb-20"
    >
      {/* Top Header Card - Avatar & Main Info */}
      <div className="glow-card p-6 bg-background-secondary relative overflow-hidden group border border-border-base">
        {/* Background Decorative Elements */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl group-hover:bg-accent/10 transition-all duration-700" />
        
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
          {/* Avatar Area */}
          <div className="relative group/avatar">
            <div className="absolute inset-0 border border-accent/20 rounded-xl transform rotate-3 scale-105 group-hover:rotate-6 transition-transform duration-500" />
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-xl overflow-hidden border-2 border-accent/50 shadow-[0_0_20px_rgba(74,222,128,0.2)] bg-background-primary relative z-10">
              <img 
                src={character.avatarUrl} 
                alt="Avatar" 
                onError={(e) => (e.currentTarget.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${character.name}`)}
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-110 group-hover:scale-100"
              />
            </div>
            <div className="absolute -bottom-2 -right-2 z-20 bg-background-elevated border border-accent/30 rounded-lg px-3 py-1 text-[10px] font-hud text-accent shadow-lg">
              LVL {character.level}
            </div>
          </div>

          {/* User Info & Bars */}
          <div className="flex-1 space-y-6 w-full text-center md:text-left">
            <div>
              <h1 className="text-3xl font-display text-text-primary tracking-widest uppercase">{character.name}</h1>
              <div className="flex items-center justify-center md:justify-start space-x-2 mt-1">
                <span className="text-text-muted font-hud text-sm">@{character.username}</span>
                <span className="text-text-muted opacity-30">•</span>
                <span className="text-accent font-hud text-xs uppercase tracking-widest bg-accent/5 border border-accent/20 px-2 py-0.5 rounded">
                    {character.rank}-Rank {character.arc === 'Freedom' ? 'Warrior' : character.arc}
                </span>
              </div>
            </div>

            {/* Bars */}
            <div className="space-y-4 max-w-md mx-auto md:mx-0">
              {/* HP Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-hud text-text-muted">
                  <div className="flex items-center gap-1">
                    <Heart size={10} className="text-red-500 fill-red-500/20" />
                    <span className="tracking-widest">HEALTH</span>
                  </div>
                  <span>{energy.hp} / 100</span>
                </div>
                <div className="h-3 bg-background-primary/50 rounded-full overflow-hidden border border-border-base/50 p-[2px]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${energy.hp}%` }}
                    className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                  />
                </div>
              </div>

              {/* XP Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-hud text-text-muted">
                   <div className="flex items-center gap-1">
                    <Star size={10} className="text-yellow-500 fill-yellow-500/20" />
                    <span className="tracking-widest">EXPERIENCE</span>
                  </div>
                  <span>{character.currentXp} / {character.xpToNextLevel}</span>
                </div>
                <div className="h-3 bg-background-primary/50 rounded-full overflow-hidden border border-border-base/50 p-[2px]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(character.currentXp / character.xpToNextLevel) * 100}%` }}
                    className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.4)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-border-base/30 sticky top-16 bg-background-primary py-2 z-20">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "px-4 sm:px-8 py-4 flex items-center space-x-2 text-xs sm:text-sm font-hud tracking-[0.2em] relative transition-colors",
                isActive ? "text-accent" : "text-text-secondary hover:text-text-primary"
              )}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{tab.label.toUpperCase()}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-tab"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent shadow-[0_0_15px_var(--accent-glow)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6"
            >
              {/* About Section */}
              <div className="md:col-span-8 glow-card p-6 bg-background-secondary space-y-6 flex flex-col justify-center">
                  <div className="p-4 rounded-lg bg-background-primary/20 border border-border-base/20">
                      <span className="text-[10px] font-hud text-text-muted tracking-widest block mb-1 uppercase">Current System Status</span>
                      <p className="text-xl font-hud text-accent uppercase tracking-wider">{character.rank} RANK WARRIOR</p>
                  </div>
              </div>

              {/* Stats & History */}
              <div className="md:col-span-4 space-y-6">
                 <div className="glow-card p-6 bg-background-secondary">
                    <button 
                      onClick={() => setIsEditModalOpen(true)}
                      className="w-full py-3 bg-accent text-background-primary font-display text-xs tracking-[0.3em] rounded-lg shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:shadow-[0_0_30px_rgba(74,222,128,0.5)] transition-all uppercase mb-6"
                    >
                      Edit Profile
                    </button>
                    
                    <div className="space-y-4">
                       <div className="flex justify-between items-center text-[10px] font-hud">
                          <span className="text-text-muted tracking-widest flex items-center gap-2">
                            <Calendar size={14} className="opacity-50" />
                            JOINED
                          </span>
                          <span className="text-text-primary">04/03/2026</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px] font-hud">
                          <span className="text-text-muted tracking-widest flex items-center gap-2">
                            <Clock size={14} className="opacity-50" />
                            TOTAL LOG INS
                          </span>
                          <span className="text-text-primary">12</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px] font-hud">
                          <span className="text-text-muted tracking-widest flex items-center gap-2">
                            <Flame size={14} className="opacity-50" />
                            DAILY STREAK
                          </span>
                          <span className="text-accent">{dailyStreak} DAYS</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px] font-hud">
                          <span className="text-text-muted tracking-widest flex items-center gap-2">
                            <Target size={14} className="opacity-50" />
                            NEXT REWARD
                          </span>
                          <span className="text-text-primary">2 DAYS</span>
                       </div>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div 
              key="stats"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="glow-card p-8 bg-background-secondary"
            >
               <div className="flex items-center justify-between mb-8">
                  <h3 className="font-display text-text-primary tracking-[0.2em] flex items-center gap-2 text-xl">
                    <BarChart2 size={24} className="text-accent" />
                    SYSTEM ATTRIBUTES
                  </h3>
               </div>
               
               <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(stats).map(([key, value]) => (
                     <div key={key} className="relative group/stat">
                        <div className="absolute inset-0 bg-accent/5 rounded-xl border border-border-base/50 group-hover:border-accent/40 transition-all duration-300" />
                        <div className="relative p-6 flex flex-col items-center gap-3">
                           <span className="text-[10px] font-hud text-text-muted tracking-[0.3em] uppercase">{key}</span>
                           <span className="text-4xl font-display text-accent tracking-tighter shadow-accent/20 [text-shadow:0_0_10px_rgba(74,222,128,0.3)]">{value}</span>
                           <div className="w-full h-1 bg-background-primary/50 rounded-full mt-2 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, (value as number) * 2)}%` }}
                                className="h-full bg-accent/30"
                              />
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </motion.div>
          )}

          {activeTab === 'achievements' && (
            <motion.div 
              key="achievements"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
               {[
                 { title: 'The Awakened One', desc: 'Reach Level 10', unlocked: character.level >= 10, rarity: 'Common' },
                 { title: 'Consistency King', desc: 'Maintain a 7-day streak', unlocked: dailyStreak >= 7, rarity: 'Rare' },
                 { title: 'Boss Slayer', desc: 'Defeat your first Boss', unlocked: false, rarity: 'Epic' },
                 { title: 'System Master', desc: 'Max out all Intellect sub-tasks', unlocked: false, rarity: 'Legendary' },
                 { title: 'Titan of Will', desc: 'Reach Level 50', unlocked: false, rarity: 'Epic' },
                 { title: 'Aura Weaver', desc: 'Unlock Spiritual tier', unlocked: false, rarity: 'Rare' },
               ].map((ach, i) => (
                 <div key={i} className={clsx(
                   "glow-card p-6 border transition-all duration-500 relative overflow-hidden group/achievement",
                   ach.unlocked ? "border-accent/40 bg-background-secondary" : "border-border-base opacity-40 grayscale bg-background-primary"
                 )}>
                    {ach.unlocked && (
                      <div className="absolute top-0 right-0 px-2 py-0.5 bg-accent/10 border-l border-b border-accent/20 text-[8px] font-hud text-accent tracking-widest uppercase">
                        {ach.rarity}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4">
                       <div className={clsx(
                         "p-3 rounded-xl transition-all duration-500",
                         ach.unlocked ? "bg-accent/10 text-accent shadow-[0_0_20px_rgba(74,222,128,0.2)] group-hover/achievement:scale-110" : "bg-background-elevated text-text-muted"
                       )}>
                          <Trophy size={20} />
                       </div>
                       <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-display text-text-primary tracking-widest mb-1 truncate">{ach.title.toUpperCase()}</h4>
                          <p className="text-[10px] font-hud text-text-muted leading-tight">{ach.desc}</p>
                       </div>
                    </div>
                    
                    {ach.unlocked && (
                      <div className="mt-4 h-1 w-full bg-accent/20 rounded-full" />
                    )}
                 </div>
               ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setIsEditModalOpen(false)}
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-background-secondary border border-border-base rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            >
              <div className="p-6 border-b border-border-base flex justify-between items-center bg-background-elevated/30">
                <h2 className="text-xl font-display text-text-primary tracking-widest">MODIFY IDENTITY</h2>
                <button 
                   onClick={() => setIsEditModalOpen(false)} 
                   className="text-text-muted hover:text-accent group"
                >
                   <X className="group-hover:rotate-90 transition-transform duration-500" size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {!showResetConfirm ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Display Name</label>
                      <input 
                        type="text" 
                        value={editData.name}
                        onChange={e => setEditData({...editData, name: e.target.value})}
                        className="w-full bg-background-primary border border-border-base rounded-lg p-3 text-sm text-text-primary font-hud focus:border-accent outline-none transition-all"
                        placeholder="e.g. Shadow Monarch"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Username (@)</label>
                      <input 
                        type="text" 
                        value={editData.username}
                        onChange={e => setEditData({...editData, username: e.target.value})}
                        className="w-full bg-background-primary border border-border-base rounded-lg p-3 text-sm text-text-primary font-hud focus:border-accent outline-none transition-all"
                        placeholder="e.g. shadowmonarch"
                      />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Email Address</label>
                       <input 
                         type="email" 
                         value={editData.email}
                         onChange={e => setEditData({...editData, email: e.target.value})}
                         className="w-full bg-background-primary border border-border-base rounded-lg p-3 text-sm text-text-primary font-hud focus:border-accent outline-none transition-all"
                         placeholder="e.g. hunter@system.com"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Profile Image URL</label>
                       <div className="flex gap-4 items-start">
                         <div className="w-16 h-16 rounded-lg border border-border-base overflow-hidden bg-background-primary shrink-0 transition-shadow duration-300 hover:shadow-[0_0_15px_var(--accent-glow)]">
                            <img 
                              src={editData.avatarUrl} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                              onError={(e) => (e.currentTarget.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${editData.name}`)}
                            />
                         </div>
                         <input 
                           type="text" 
                           value={editData.avatarUrl}
                           onChange={e => setEditData({...editData, avatarUrl: e.target.value})}
                           className="flex-1 bg-background-primary border border-border-base rounded-lg p-3 text-sm text-text-primary font-hud focus:border-accent outline-none transition-all"
                           placeholder="https://images.unsplash.com/..."
                         />
                       </div>
                    </div>


                    <div className="pt-4 flex flex-col gap-3">
                       <button 
                         type="submit"
                         className="w-full py-3 bg-accent text-background-primary font-display text-xs tracking-[0.2em] rounded-lg hover:shadow-[0_0_20px_rgba(74,222,128,0.3)] transition-all"
                       >
                         SAVE CHANGES
                       </button>
                       <button 
                         type="button"
                         onClick={() => setShowResetConfirm(true)}
                         className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-400 font-display text-xs tracking-[0.2em] rounded-lg hover:bg-red-500 hover:text-white transition-all"
                       >
                         RESET EVERYTHING
                       </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6 py-4 animate-in fade-in zoom-in-95 duration-300">
                     <div className="text-center space-y-2">
                        <h3 className="text-red-500 font-display text-lg tracking-widest">CRITICAL WARNING</h3>
                        <p className="text-text-muted text-xs font-hud leading-relaxed">
                          This action will wipe all progress, stats, and projects. 
                          This cannot be undone. 
                        </p>
                     </div>

                     <div className="space-y-3">
                        <label className="text-[10px] font-hud text-text-muted tracking-widest text-center block">
                          TYPE <span className="text-red-500 font-bold">CONFIRM</span> TO WIPE SYSTEM
                        </label>
                        <input 
                          type="text" 
                          value={confirmText}
                          onChange={e => setConfirmText(e.target.value)}
                          className="w-full bg-background-primary border border-red-500/30 rounded-lg p-3 text-center text-sm text-red-500 font-hud focus:border-red-500 outline-none transition-all"
                          placeholder="Type here..."
                        />
                     </div>

                     <div className="flex gap-3">
                        <button 
                          onClick={() => { setShowResetConfirm(false); setConfirmText(''); }}
                          className="flex-1 py-3 bg-background-elevated border border-border-base text-text-muted font-display text-[10px] tracking-widest rounded-lg hover:text-text-primary transition-all"
                        >
                          CANCEL
                        </button>
                        <button 
                          onClick={handleReset}
                          disabled={confirmText !== 'CONFIRM'}
                          className="flex-1 py-3 bg-red-600 text-white font-display text-[10px] tracking-widest rounded-lg disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                        >
                          WIPE SYSTEM
                        </button>
                     </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
