import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, X } from 'lucide-react';
import clsx from 'clsx';

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  placeholder?: string;
  className?: string;
}

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function formatDisplay(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function DatePicker({ value, onChange, placeholder = 'Set deadline...', className }: DatePickerProps) {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const getInitialMonth = () => {
    if (value) {
      const [year, month] = value.split('-').map(Number);
      return { year, month };
    }
    return { year: today.getFullYear(), month: today.getMonth() + 1 };
  };

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(getInitialMonth().year);
  const [viewMonth, setViewMonth] = useState(getInitialMonth().month);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // When value changes, update view to that month
  useEffect(() => {
    if (value) {
      const [year, month] = value.split('-').map(Number);
      setViewYear(year);
      setViewMonth(month);
    }
  }, [value]);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month - 1, 1).getDay();

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth() + 1);
    onChange(todayStr);
  };

  const handleDayClick = (day: number) => {
    const m = String(viewMonth).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${viewYear}-${m}-${d}`);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setOpen(false);
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  // Build grid: blanks + days
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];
  // Pad to full rows
  while (cells.length % 7 !== 0) cells.push(null);

  const isSelected = (day: number) => {
    if (!value || !day) return false;
    const m = String(viewMonth).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return value === `${viewYear}-${m}-${d}`;
  };
  const isToday = (day: number) => {
    if (!day) return false;
    const m = String(viewMonth).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return todayStr === `${viewYear}-${m}-${d}`;
  };

  return (
    <div ref={containerRef} className={clsx('relative', className)}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={clsx(
          'flex items-center gap-2 w-full px-3 py-2 rounded-lg border transition-all text-left',
          'bg-background-primary border-border-base hover:border-accent',
          'text-xs font-hud tracking-widest',
          open ? 'border-accent shadow-[0_0_10px_var(--accent-glow)]' : '',
          value ? 'text-accent' : 'text-text-muted'
        )}
      >
        <Calendar size={13} className={value ? 'text-accent' : 'text-text-muted'} />
        <span className="flex-1 uppercase">{value ? formatDisplay(value) : placeholder}</span>
        {value && (
          <span
            onClick={handleClear}
            className="p-0.5 rounded hover:bg-red-500/20 hover:text-red-400 text-text-muted transition-colors cursor-pointer"
          >
            <X size={12} />
          </span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[999] top-full mt-2 left-0 w-72 bg-background-secondary border border-border-base rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden"
            style={{ backdropFilter: 'blur(20px)' }}
          >
            {/* Selected display bar */}
            <div className="px-4 pt-4 pb-2 border-b border-border-base/50">
              <div className={clsx(
                'px-3 py-2 rounded-lg text-sm font-hud tracking-widest uppercase text-center',
                value ? 'bg-accent text-background-primary' : 'bg-background-elevated text-text-muted'
              )}>
                {value ? formatDisplay(value) : 'No date selected'}
              </div>
            </div>

            {/* Month navigation */}
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-display text-text-primary tracking-wider">
                {MONTHS_FULL[viewMonth - 1]} {viewYear}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goToday}
                  className="text-[10px] font-hud text-accent tracking-widest uppercase px-2 py-1 rounded hover:bg-accent/10 transition-colors mr-1"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg hover:bg-background-elevated text-text-muted hover:text-text-primary transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg hover:bg-background-elevated text-text-muted hover:text-text-primary transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 px-3 pb-1">
              {DAYS.map(d => (
                <div key={d} className="text-center text-[10px] font-hud text-text-muted tracking-widest py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 px-3 pb-3 gap-y-0.5">
              {cells.map((day, i) => {
                const selected = day ? isSelected(day) : false;
                const today_ = day ? isToday(day) : false;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!day}
                    onClick={() => day && handleDayClick(day)}
                    className={clsx(
                      'h-8 w-full flex items-center justify-center rounded-lg text-xs font-hud transition-all',
                      !day && 'opacity-0 pointer-events-none',
                      selected && 'bg-accent text-background-primary font-bold shadow-[0_0_10px_var(--accent-glow)]',
                      !selected && today_ && 'bg-background-elevated border border-accent text-accent',
                      !selected && !today_ && day && 'text-text-secondary hover:bg-background-elevated hover:text-text-primary'
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Footer actions */}
            <div className="border-t border-border-base/50 px-4 py-3">
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] font-hud text-text-muted hover:text-red-400 tracking-widest uppercase transition-colors"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
