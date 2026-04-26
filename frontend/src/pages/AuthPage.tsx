import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Sword, Shield, Zap, ChevronRight, Loader2, Dumbbell, Brain, Scissors, Flame, Star } from 'lucide-react';
import clsx from 'clsx';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

// ─── Animated background particles ──────────────────────────────────────────
function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px bg-accent/40"
          style={{
            left: `${Math.random() * 100}%`,
            height: `${20 + Math.random() * 80}px`,
            top: '-10%',
          }}
          animate={{
            y: ['0vh', '110vh'],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 6,
            ease: 'linear',
          }}
        />
      ))}
      {/* Corner decorative glows */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
    </div>
  );
}

// ─── Scanline grid overlay ───────────────────────────────────────────────────
function GridOverlay() {
  return (
    <div
      className="absolute inset-0 pointer-events-none opacity-20"
      style={{
        backgroundImage: `
          linear-gradient(var(--accent-border) 1px, transparent 1px),
          linear-gradient(90deg, var(--accent-border) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }}
    />
  );
}

// ─── All 6 stat attribute pills ─────────────────────────────────────────────
const statPills = [
  { icon: Dumbbell, label: 'Physical',  value: 'STR',  color: 'text-red-400' },
  { icon: Brain,    label: 'Psyche',    value: 'PSY',  color: 'text-purple-400' },
  { icon: Zap,      label: 'Intellect', value: 'INT',  color: 'text-yellow-400' },
  { icon: Scissors, label: 'Craft',     value: 'CRF',  color: 'text-blue-400' },
  { icon: Star,     label: 'Spiritual', value: 'SPR',  color: 'text-pink-400' },
  { icon: Shield,   label: 'Core',      value: 'CORE', color: 'text-accent' },
];

// ─── Input field component ──────────────────────────────────────────────────
function HudInput({
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  error,
  rightElement,
}: {
  label: string;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  rightElement?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-hud text-text-secondary tracking-[0.25em] uppercase block">
        {label}
      </label>
      <div
        className={clsx(
          'relative flex items-center border rounded-lg overflow-hidden transition-all duration-200 bg-background-primary/60 backdrop-blur-sm',
          error ? 'border-red-500/60' : 'border-border-base focus-within:border-accent focus-within:shadow-[0_0_15px_var(--accent-glow)]'
        )}
      >
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent p-3.5 text-sm font-body text-text-primary outline-none placeholder:text-text-muted placeholder:normal-case placeholder:tracking-normal tracking-wide"
        />
        {rightElement && (
          <div className="pr-3 flex items-center shrink-0">{rightElement}</div>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-[10px] font-hud text-red-400 tracking-widest"
          >
            ⚠ {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Auth Page ──────────────────────────────────────────────────────────
export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const checkAuth = useAuthStore((s) => s.checkAuth);

  // Reset errors when switching mode
  useEffect(() => {
    setErrors({});
    setName('');
    setUsername('');
    setEmail('');
    setIdentifier('');
    setPassword('');
    setConfirmPassword('');
  }, [mode]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (mode === 'signup') {
      if (!name.trim()) errs.name = 'Display name is required';
      if (!username.trim()) errs.username = 'Username is required';
      else if (username.includes(' ')) errs.username = 'No spaces allowed';
      if (!email.trim() || !email.includes('@')) errs.email = 'Valid email required';
      if (password.length < 8) errs.password = 'Minimum 8 characters';
      if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    } else {
      if (!identifier.trim()) errs.identifier = 'Username or email required';
    }
    if (!password) errs.password = errs.password ?? 'Password is required';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);
    setErrors({});
    
    try {
      const { apiFetch } = await import('../lib/api');
      if (mode === 'signup') {
        await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ display_name: name, username, email, password })
        });
      } else {
        await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password })
        });
      }
      
      // Successfully authenticated, now fetch the initial user data and game state!
      await checkAuth();
      
    } catch (err: any) {
      if (mode === 'login') {
        setErrors({ identifier: err.message || 'Authentication failed' });
      } else {
        setErrors({ email: err.message || 'Authentication failed' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-primary flex items-start relative overflow-hidden">
      <Particles />
      <GridOverlay />

      {/* ── Left Panel: Lore / Branding ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex w-1/2 min-h-screen flex-col justify-center gap-10 p-14 relative border-r border-border-base"
      >
        {/* Top logo */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 border border-accent/60 rounded flex items-center justify-center shadow-[0_0_15px_var(--accent-glow)]">
              <Sword size={16} className="text-accent" />
            </div>
            <span className="font-display text-accent tracking-[0.3em] text-sm uppercase">
              System
            </span>
          </div>
          <h1 className="font-display text-8xl text-text-primary leading-none tracking-tight mb-4">
            QUESTISM
          </h1>
          <p className="font-hud text-text-muted text-xs tracking-[0.2em] uppercase leading-relaxed max-w-xs">
            Your life is the dungeon.<br />
            Every task is a quest.<br />
            Level up or get left behind.
          </p>
        </div>

        {/* Center — stat pills grid */}
        <div>
          <p className="font-hud text-[10px] text-text-muted tracking-[0.3em] uppercase mb-4">
            — System Attributes —
          </p>
          <div className="grid grid-cols-2 gap-3">
            {statPills.map(({ icon: Icon, label, value, color }) => (
              <motion.div
                key={value}
                whileHover={{ scale: 1.04 }}
                className="flex items-center gap-3 p-3 border border-border-base rounded-xl bg-background-secondary/50 backdrop-blur-sm group hover:border-accent/30 transition-all duration-300"
              >
                <div className={clsx(
                  'w-8 h-8 border rounded-lg flex items-center justify-center bg-background-elevated/60 group-hover:shadow-[0_0_12px_var(--accent-glow)] transition-all shrink-0',
                  'border-border-base group-hover:border-accent/30'
                )}>
                  <Icon size={14} className={color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-[9px] font-hud tracking-widest uppercase truncate', color)}>{value}</p>
                  <p className="text-[8px] font-hud text-text-muted tracking-widest truncate">{label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom quote */}
        <div className="border-l-2 border-accent/30 pl-4">
          <p className="font-lore text-text-secondary text-sm italic leading-relaxed">
            "Do you want to become a player?"
          </p>
          <p className="font-hud text-[10px] text-text-muted tracking-widest mt-2 uppercase">
            — The System
          </p>
        </div>
      </motion.div>

      {/* ── Right Panel: Auth Form ── */}
      <div className="flex-1 min-h-screen flex items-center justify-center p-6 lg:p-14 relative">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          {/* Card */}
          <div className="bg-background-secondary border border-border-base rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.6)] backdrop-blur-md">
            {/* Card header */}
            <div className="p-7 border-b border-border-base bg-background-elevated/20">
              {/* Mode toggle tabs */}
              <div className="flex bg-background-primary/60 rounded-xl p-1 mb-7 border border-border-base">
                {(['login', 'signup'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setMode(tab)}
                    className={clsx(
                      'flex-1 py-2.5 text-xs font-hud tracking-[0.2em] uppercase rounded-lg transition-all duration-300',
                      mode === tab
                        ? 'bg-accent text-background-primary shadow-[0_0_15px_var(--accent-glow)]'
                        : 'text-text-secondary hover:text-text-primary'
                    )}
                  >
                    {tab === 'login' ? 'Login' : 'Register'}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-2xl text-text-primary tracking-widest uppercase">
                {mode === 'login' ? 'Access System' : 'Awakening Protocol'}
              </h2>
              <p className="font-hud text-[11px] text-text-muted tracking-[0.2em] mt-1.5 uppercase">
                {mode === 'login'
                  ? 'Welcome back, Hunter. Enter your credentials.'
                  : 'Begin your ascent. Create your Hunter profile.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-7 space-y-4">
              <AnimatePresence mode="wait">
                {mode === 'signup' && (
                  <motion.div
                    key="signup-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <HudInput
                      label="Display Name"
                      placeholder="e.g. Shadow Monarch"
                      value={name}
                      onChange={setName}
                      error={errors.name}
                    />
                    <HudInput
                      label="Username"
                      placeholder="e.g. shadowmonarch"
                      value={username}
                      onChange={setUsername}
                      error={errors.username}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {mode === 'login' ? (
                <HudInput
                  label="Username"
                  placeholder="e.g. shadowmonarch"
                  type="text"
                  value={identifier}
                  onChange={setIdentifier}
                  error={errors.identifier}
                />
              ) : (
                <HudInput
                  label="Email Address"
                  placeholder="hunter@system.com"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  error={errors.email}
                />
              )}

              <HudInput
                label="Password"
                placeholder="Min. 8 characters"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={setPassword}
                error={errors.password}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-text-muted hover:text-accent transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />

              <AnimatePresence mode="wait">
                {mode === 'signup' && (
                  <motion.div
                    key="confirm-password"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <HudInput
                      label="Confirm Password"
                      placeholder="Re-enter password"
                      type="password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      error={errors.confirmPassword}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <div className="pt-2">
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={clsx(
                    'w-full py-4 font-display text-sm tracking-[0.3em] uppercase rounded-xl transition-all duration-300 flex items-center justify-center gap-3',
                    'bg-accent text-background-primary',
                    'shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_35px_var(--accent-glow)]',
                    'disabled:opacity-60 disabled:cursor-not-allowed'
                  )}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Connecting to System...</span>
                    </>
                  ) : mode === 'login' ? (
                    <>
                      <span>Enter System</span>
                      <ChevronRight size={16} />
                    </>
                  ) : (
                    <>
                      <span>Awaken</span>
                      <ChevronRight size={16} />
                    </>
                  )}
                </motion.button>
              </div>

              {/* Switch mode link */}
              <p className="text-center text-[11px] font-hud text-text-muted tracking-widest pt-2">
                {mode === 'login' ? (
                  <>
                    No account?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className="text-accent hover:underline underline-offset-2 transition-colors"
                    >
                      Register as a Hunter
                    </button>
                  </>
                ) : (
                  <>
                    Already awakened?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-accent hover:underline underline-offset-2 transition-colors"
                    >
                      Login here
                    </button>
                  </>
                )}
              </p>
            </form>
          </div>

          {/* Bottom note */}
          <p className="text-center text-[9px] font-hud text-text-muted tracking-[0.2em] uppercase mt-6">
            Questism System © 2026 — All progress is yours alone.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
