import { Link, useLocation } from 'react-router-dom';
import { Compass, FolderOpen, User, Table, Target, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { id: '/', label: 'Explore Quests', icon: Compass },
  { id: '/tasks', label: 'Tasks', icon: Target },
  { id: '/quests', label: 'Projects', icon: FolderOpen },
  { id: '/stats', label: 'Self', icon: User },
  { id: '/archive', label: 'Tableview', icon: Table },
];

export function Navbar() {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  return (
    <nav className="w-full border-b border-border-base bg-background-primary/80 backdrop-blur-md sticky top-0 z-[100]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex space-x-8 h-full">
          {navItems.map((item) => {
            const isActive = location.pathname === item.id;
            const Icon = item.icon;
            return (
              <Link 
                key={item.id} 
                to={item.id}
                className={clsx(
                  "relative h-full flex items-center space-x-2 px-2 text-sm font-hud transition-colors",
                  isActive ? "text-accent" : "text-text-secondary hover:text-text-primary"
                )}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                
                {isActive && (
                  <motion.div 
                    layoutId="navbar-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent shadow-[0_0_10px_var(--accent-glow)]"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* User pill + logout */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-base bg-background-elevated/40 backdrop-blur-sm">
              <div className="w-5 h-5 rounded border border-accent/40 bg-accent/10 flex items-center justify-center text-accent text-[10px] font-display uppercase">
                {user.name.charAt(0)}
              </div>
              <span className="text-[11px] font-hud text-text-secondary tracking-widest hidden sm:block">
                @{user.username}
              </span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              title="Logout"
              className="p-2 rounded-lg border border-border-base text-text-muted hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 transition-all duration-200"
            >
              <LogOut size={14} />
            </motion.button>
          </div>
        )}
      </div>
    </nav>
  );
}

