import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Briefcase, BookOpen, Code, Music, Scissors, Sparkles, Languages, Terminal, Palette, Globe, Trophy } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import type { StatArea, ProjectQuest } from '../../types/game';
import clsx from 'clsx';

const ICONS = {
  Briefcase, BookOpen, Code, Music, Scissors, Sparkles, Languages, Terminal, Palette, Globe, Trophy
};

const STAT_AREAS: { value: StatArea; label: string; color: string }[] = [
  { value: 'physical', label: 'Physical', color: 'text-red-500' },
  { value: 'psyche', label: 'Psyche', color: 'text-pink-500' },
  { value: 'intellect', label: 'Intellect', color: 'text-blue-500' },
  { value: 'craft', label: 'Craft', color: 'text-orange-500' },
  { value: 'spiritual', label: 'Spiritual', color: 'text-purple-500' },
  { value: 'core', label: 'Core', color: 'text-accent' },
];

interface EditProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectQuest;
}

export function EditProjectModal({ isOpen, onClose, project }: EditProjectModalProps) {
  const updateProject = useGameStore(state => state.updateProject);
  
  const [formData, setFormData] = useState({
    title: project.title,
    description: project.description || '',
    statArea: (project.statArea || 'core') as StatArea,
    icon: project.icon || 'Sparkles',
    category: project.category || 'General',
    coverImage: project.coverImage || ''
  });

  // Sync with project if it changes
  useEffect(() => {
    setFormData({
      title: project.title,
      description: project.description || '',
      statArea: (project.statArea || 'core') as StatArea,
      icon: project.icon || 'Sparkles',
      category: project.category || 'General',
      coverImage: project.coverImage || ''
    });
  }, [project.id]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    updateProject(project.id, {
      title: formData.title,
      description: formData.description,
      statArea: formData.statArea,
      icon: formData.icon,
      category: formData.category,
      coverImage: formData.coverImage
    });

    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[2000] flex justify-center items-start pt-24 pb-12 px-4 overflow-y-auto custom-scrollbar"
          data-lenis-prevent
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-background-secondary border border-border-base rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden shrink-0"
          >
            {/* Header */}
            <div className="p-6 border-b border-border-base flex justify-between items-center bg-background-elevated/30">
              <div className="flex flex-col">
                <span className="text-[10px] font-hud text-accent tracking-widest uppercase">System Recalibration</span>
                <h2 className="text-2xl font-display text-text-primary tracking-wider">UPDATE PURSUIT PARAMETERS</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-text-muted hover:text-accent transition-colors rounded-lg hover:bg-background-elevated"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Title Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Project Designation</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Master Quantum Mechanics"
                  className="w-full bg-background-primary border border-border-base focus:border-accent p-3 rounded-lg outline-none text-text-primary font-body transition-all"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              {/* Description Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Mission Objectives Description</label>
                <textarea
                  className="w-full bg-background-primary border border-border-base focus:border-accent p-3 rounded-lg outline-none text-text-primary font-body text-sm min-h-[80px] transition-all resize-none"
                  placeholder="Define your objectives..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Stat Area Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Attributes</label>
                <div className="grid grid-cols-3 gap-2">
                  {STAT_AREAS.map(stat => (
                    <button
                      key={stat.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, statArea: stat.value })}
                      className={clsx(
                        "p-2 text-[10px] font-hud border rounded-lg transition-all flex flex-col items-center gap-1",
                        formData.statArea === stat.value 
                          ? "border-accent bg-accent/10 text-accent shadow-[0_0_10px_var(--accent-glow)]" 
                          : "border-border-base text-text-muted hover:border-text-muted"
                      )}
                    >
                      <span className={clsx("font-bold", formData.statArea === stat.value ? "opacity-100" : "opacity-70")}>
                        {stat.label.toUpperCase()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Card Icon</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(ICONS).map(([name, Icon]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: name })}
                      className={clsx(
                        "p-2 rounded-lg border transition-all",
                        formData.icon === name 
                          ? "border-accent bg-accent/20 text-accent" 
                          : "border-border-base text-text-muted hover:bg-background-elevated"
                      )}
                    >
                      <Icon size={18} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-hud text-text-muted tracking-widest uppercase block">Cover Image (URL)</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-background-primary border border-border-base focus:border-accent p-3 rounded-lg outline-none text-text-primary font-body text-xs transition-all"
                  value={formData.coverImage}
                  onChange={e => setFormData({ ...formData, coverImage: e.target.value })}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-accent hover:bg-accent-dim text-background-primary font-display py-4 rounded-lg tracking-[0.2em] transition-all shadow-[0_0_20px_rgba(0,255,157,0.3)] hover:shadow-[0_0_30px_var(--accent-glow)] flex items-center justify-center gap-2 group"
              >
                COMMIT SYSTEM CALIBRATION
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
