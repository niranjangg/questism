import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sword, Zap, Brain, Sparkles, ChevronRight, Check, User, Link as LinkIcon, Upload, Image as ImageIcon } from 'lucide-react';
import clsx from 'clsx';
import { useAuthStore } from '../store/authStore';
import { apiFetch } from '../lib/api';

const AVATAR_SEEDS = [
  'Midnight', 'Shadow', 'Phoenix', 'Glitch', 'Zenith', 'Rogue', 'Titan', 'Ghost'
];

const ARCS = [
  { id: 'awakening', name: 'First Awakening', desc: 'The system has chosen you. Your journey begins in the shadows.', icon: Sparkles },
  { id: 'labyrinth', name: 'The Labyrinth', desc: 'Navigate the complex trials of everyday life with calculated precision.', icon: Brain },
  { id: 'ascension', name: 'Monarch Ascent', desc: 'Command your destiny. Rise above the limitations of a normal hunter.', icon: Sword },
];

export function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [avatarMethod, setAvatarMethod] = useState<'link' | 'upload'>('link');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [selectedArc, setSelectedArc] = useState(ARCS[0].id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);

  const checkAuth = useAuthStore((s) => s.checkAuth);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreview(reader.result as string);
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      await apiFetch('/me/character', {
        method: 'PATCH',
        body: JSON.stringify({
          avatar_url: avatarUrl || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${Math.random()}`,
          arc: ARCS.find(a => a.id === selectedArc)?.name,
          onboarding_completed: true,
        })
      });
      await checkAuth();
    } catch (err) {
      console.error('Onboarding failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl relative z-10"
      >
        <div className="bg-background-secondary/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl">
          
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/10 rounded-xl border border-accent/20 mb-4">
              <Zap className="text-accent" size={24} />
            </div>
            <h1 className="font-display text-4xl text-text-primary tracking-widest uppercase mb-2">
              System Initialization
            </h1>
            <p className="font-hud text-text-secondary text-xs uppercase tracking-[0.2em]">
              Step {step} of 2 — Configure your Hunter Profile
            </p>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h3 className="font-hud text-sm text-text-primary uppercase tracking-widest mb-6 flex items-center gap-2">
                    <User size={16} className="text-accent" />
                    Hunter Profile Image
                  </h3>
                  
                  <div className="flex gap-4 mb-8">
                    {([{ id: 'link', icon: LinkIcon, label: 'URL Link' }, { id: 'upload', icon: Upload, label: 'Upload File' }] as const).map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setAvatarMethod(method.id)}
                        className={clsx(
                          "flex-1 flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all duration-300",
                          avatarMethod === method.id 
                            ? "bg-accent/10 border-accent text-accent" 
                            : "bg-background-elevated border-white/5 text-text-secondary hover:border-white/20"
                        )}
                      >
                        <method.icon size={20} />
                        <span className="font-hud text-[10px] uppercase tracking-widest">{method.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-6">
                    {avatarMethod === 'link' ? (
                      <div className="space-y-4">
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Paste your image URL here..."
                            value={avatarUrl}
                            onChange={(e) => setAvatarUrl(e.target.value)}
                            className="w-full bg-background-elevated border border-white/10 rounded-xl p-4 pl-12 font-hud text-xs text-text-primary outline-none focus:border-accent/50 transition-colors"
                          />
                          <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                        </div>
                        {avatarUrl && (
                          <div className="flex justify-center">
                            <div className="w-32 h-32 rounded-2xl border-2 border-accent/30 overflow-hidden bg-background-primary shadow-xl">
                              <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://api.dicebear.com/7.x/pixel-art/svg?seed=error')} />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:border-accent/40 bg-background-elevated/30 transition-all group">
                          {uploadPreview ? (
                            <div className="w-24 h-24 rounded-xl overflow-hidden border border-accent/20">
                              <img src={uploadPreview} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <div className="w-12 h-12 rounded-full bg-accent/5 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                                <Upload className="text-accent" size={24} />
                              </div>
                              <p className="font-hud text-[10px] text-text-secondary uppercase tracking-widest">Click to upload image</p>
                              <p className="text-[9px] text-text-muted">PNG, JPG or WEBP (Max 2MB)</p>
                            </div>
                          )}
                          <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setStep(2)}
                    className="flex items-center gap-3 px-8 py-4 bg-accent text-background-primary font-display text-sm tracking-widest uppercase rounded-xl shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:scale-105 transition-transform"
                  >
                    Next Protocol <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h3 className="font-hud text-sm text-text-primary uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Shield size={16} className="text-accent" />
                    Select Your Starting Arc
                  </h3>
                  <div className="space-y-4">
                    {ARCS.map((arc) => (
                      <button
                        key={arc.id}
                        onClick={() => setSelectedArc(arc.id)}
                        className={clsx(
                          "flex items-center gap-6 w-full p-5 rounded-2xl text-left transition-all duration-300",
                          selectedArc === arc.id 
                            ? "bg-accent/10 border border-accent shadow-[0_0_20px_rgba(74,222,128,0.1)]" 
                            : "bg-background-elevated/50 border border-white/5 hover:bg-background-elevated"
                        )}
                      >
                        <div className={clsx(
                          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border",
                          selectedArc === arc.id ? "bg-accent/20 border-accent/40" : "bg-background-primary border-white/10"
                        )}>
                          <arc.icon size={24} className={selectedArc === arc.id ? "text-accent" : "text-text-secondary"} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={clsx("font-display text-lg tracking-widest uppercase mb-1", selectedArc === arc.id ? "text-accent" : "text-text-primary")}>
                            {arc.name}
                          </p>
                          <p className="text-xs font-hud text-text-secondary tracking-widest leading-relaxed">
                            {arc.desc}
                          </p>
                        </div>
                        {selectedArc === arc.id && (
                          <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center shadow-lg">
                            <Check size={14} className="text-background-primary" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="font-hud text-[10px] text-text-muted hover:text-text-primary uppercase tracking-widest transition-colors"
                  >
                    ← Reconfigure Identity
                  </button>
                  <button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="flex items-center gap-3 px-10 py-4 bg-accent text-background-primary font-display text-sm tracking-widest uppercase rounded-xl shadow-[0_0_30px_rgba(74,222,128,0.4)] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Initializing..." : "Awaken Now"} <Sparkles size={18} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
        
        <p className="text-center mt-8 font-hud text-[10px] text-text-muted tracking-[0.3em] uppercase opacity-50">
          SYSTEM NOTICE: Identity configuration is permanent until level 10.
        </p>
      </motion.div>
    </div>
  );
}
