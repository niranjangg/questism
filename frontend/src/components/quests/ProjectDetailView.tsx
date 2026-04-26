import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2, Minimize2, CheckCircle2, Plus, Sparkles, Briefcase, BookOpen, Code, Music, Scissors, Languages, Terminal, Palette, Globe, Trophy, Image as ImageIcon, Frame, Trash2, Zap, Edit3, Calendar, Pencil, Check } from 'lucide-react';
import { DatePicker } from '../ui/DatePicker';
import { useGameStore } from '../../store/gameStore';
import clsx from 'clsx';
import { useState, useEffect } from 'react';
import { EditProjectModal } from './EditProjectModal';

const ICONS: Record<string, any> = {
  Briefcase, BookOpen, Code, Music, Scissors, Sparkles, Languages, Terminal, Palette, Globe, Trophy
};

export function ProjectDetailView() {
  const activeProjectId = useGameStore(state => state.activeProjectId);
  const projects = useGameStore(state => state.projects);
  const setActiveProject = useGameStore(state => state.setActiveProject);
  const toggleProjectTask = useGameStore(state => state.toggleProjectTask);
  const addProjectTask = useGameStore(state => state.addProjectTask);
  const updateProjectTask = useGameStore(state => state.updateProjectTask);
  const deleteProjectTask = useGameStore(state => state.deleteProjectTask);
  
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageFit, setImageFit] = useState<'cover' | 'contain'>('cover');
  const [newTask, setNewTask] = useState({ title: '', xp: 50, stat: 10, coins: 10, deadline: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDeadline, setEditTaskDeadline] = useState('');
  const [editTaskCoin, setEditTaskCoin] = useState(10);

  const project = projects.find(p => p.id === activeProjectId);

  // Lock scroll when modal is open
  useEffect(() => {
    if (activeProjectId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [activeProjectId]);

  if (!project) return null;

  const Icon = ICONS[project.icon || ''] || Sparkles;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    addProjectTask(project.id, {
      title: newTask.title,
      xpReward: newTask.xp,
      statReward: newTask.stat,
      coinReward: newTask.coins,
      deadline: newTask.deadline || undefined
    });
    setNewTask({ title: '', xp: 50, stat: 10, coins: 10, deadline: '' });
  };

  return (
    <>
      <AnimatePresence>
        {activeProjectId && (
          <div className={clsx(
            "fixed inset-0 z-[1000] flex transition-all duration-300",
            isFullscreen ? "p-0" : "justify-center items-start pt-20 pb-10 px-4 md:px-0"
          )}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl"
              onClick={() => setActiveProject(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                y: 0,
              }}
              transition={{ 
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1]
              }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={clsx(
                "bg-background-primary border border-border-base shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col z-[130] transition-shadow duration-500",
                isFullscreen 
                  ? "fixed inset-0 w-full h-full max-w-none rounded-none" 
                  : "relative w-[90%] max-w-4xl h-[85vh] rounded-3xl ring-1 ring-white/10"
              )}
            >
              {/* Control Bar */}
              <div className="absolute top-4 right-4 z-[130] flex items-center space-x-2">
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="p-2 bg-background-primary/50 backdrop-blur border border-border-base text-text-muted hover:text-accent rounded-full transition-all cursor-pointer"
                  title="Edit Project Details"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 bg-background-primary/50 backdrop-blur border border-border-base text-text-muted hover:text-accent rounded-full transition-all cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
                <button 
                  onClick={() => setActiveProject(null)}
                  className="p-2 bg-background-primary/50 backdrop-blur border border-border-base text-text-muted hover:text-accent rounded-full transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
 
              <div 
                className="flex-1 overflow-y-auto custom-scrollbar min-h-0"
                data-lenis-prevent
              >
                {/* Cover Image */}
                <div className={clsx(
                  "w-full relative group transition-all duration-500 bg-background-elevated/20",
                  isFullscreen ? "h-[30vh]" : "h-48 md:h-64",
                  imageFit === 'contain' && "py-4"
                )}>
                  <img 
                    src={project.coverImage} 
                    className={clsx(
                      "w-full h-full transition-all duration-1000",
                      imageFit === 'cover' ? "object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100" : "object-contain"
                    )}
                    alt="cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-primary via-transparent to-transparent pointer-events-none" />
                  
                  <button 
                    onClick={() => setImageFit(prev => prev === 'cover' ? 'contain' : 'cover')}
                    className="absolute bottom-4 right-4 z-20 p-2 bg-background-primary/40 backdrop-blur-md border border-border-base text-text-muted hover:text-accent rounded-lg opacity-0 group-hover:opacity-100 transition-all flex items-center gap-2 text-[10px] font-hud uppercase tracking-widest shadow-lg"
                  >
                    {imageFit === 'cover' ? <Frame size={14} /> : <ImageIcon size={14} />}
                    {imageFit === 'cover' ? 'Fit' : 'Cover'}
                  </button>
                </div>

                {/* Header Content */}
                <div className={clsx(
                  "max-w-3xl mx-auto px-6 md:px-10 relative z-10 pb-20",
                  imageFit === 'cover' ? "-mt-10" : "mt-8"
                )}>
                  {/* Floating Icon area */}
                  <div className="w-20 h-20 bg-background-secondary border-4 border-background-primary rounded-2xl flex items-center justify-center shadow-2xl mb-6 group transition-all duration-500 hover:scale-110 hover:border-accent/30 overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-accent/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Icon size={40} className="text-accent group-hover:drop-shadow-[0_0_15px_var(--accent-glow)] transition-all" />
                  </div>

                  <div className="flex items-center space-x-2 text-[9px] font-hud text-text-muted mb-3 tracking-[0.2em] uppercase opacity-80">
                    <span className="hover:text-accent cursor-pointer" onClick={() => setActiveProject(null)}>PROJECTS</span>
                    <span>/</span>
                    <span className="text-accent/60">{project.category}</span>
                  </div>

                  <h1 className="text-3xl md:text-4xl font-display text-text-primary tracking-wider mb-6 leading-tight">
                    {project.title}
                  </h1>
                  
                  <p className="text-text-secondary font-body leading-relaxed max-w-2xl mb-12 opacity-80">
                    {project.description || 'Define your objectives for this pursuit...'}
                  </p>

                  {/* Tasks Section */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-border-base pb-3">
                      <h3 className="text-[10px] font-hud tracking-[0.3em] text-accent uppercase flex items-center gap-2">
                         <Zap size={14} />
                         Mission Objectives
                      </h3>
                      <span className="text-[10px] font-hud text-text-muted tracking-widest">
                        {project.tasks?.filter(t => t.completed).length || 0} / {project.tasks?.length || 0} COMPLETED
                      </span>
                    </div>

                    {/* Task List */}
                    <div className="space-y-2">
                      {project.tasks?.map((task) => {
                        const isEditing = editingTaskId === task.id;
                        return (
                        <motion.div 
                          key={task.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={clsx(
                            "group flex items-center gap-4 p-3 rounded-xl border transition-all",
                            task.completed 
                              ? "bg-accent/5 border-accent/20 opacity-60" 
                              : "bg-background-secondary/30 border-border-base hover:border-accent/40 hover:bg-background-secondary/60"
                          )}
                        >
                          <div 
                            className={clsx(
                              "w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer shrink-0",
                              task.completed ? "bg-accent border-accent text-background-primary" : "border-border-base group-hover:border-accent/60"
                            )}
                            onClick={() => toggleProjectTask(project.id, task.id)}
                          >
                            {task.completed && <CheckCircle2 size={12} strokeWidth={3} />}
                          </div>

                          <div className="flex-1 min-w-0">
                            {isEditing ? (
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  if (editTaskTitle.trim()) {
                                    updateProjectTask(project.id, task.id, { 
                                      title: editTaskTitle.trim(),
                                      deadline: editTaskDeadline || undefined,
                                      coinReward: editTaskCoin
                                    });
                                    setEditingTaskId(null);
                                    setEditTaskTitle('');
                                    setEditTaskDeadline('');
                                  }
                                }}
                                className="flex flex-col gap-2 w-full"
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    autoFocus
                                    type="text"
                                    value={editTaskTitle}
                                    onChange={(e) => setEditTaskTitle(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Escape') { setEditingTaskId(null); setEditTaskTitle(''); setEditTaskDeadline(''); } }}
                                    className="flex-1 bg-background-primary border border-accent p-2.5 outline-none rounded text-xs font-hud tracking-widest uppercase text-text-primary shadow-[0_0_10px_var(--accent-glow)]"
                                  />
                                  <button 
                                    type="submit"
                                    className="p-1 text-accent hover:bg-accent/20 rounded transition-colors"
                                    title="Save"
                                  >
                                    <Check size={14} />
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={() => { setEditingTaskId(null); setEditTaskTitle(''); setEditTaskDeadline(''); }}
                                    className="p-1 text-text-muted hover:text-red-400 rounded transition-colors"
                                    title="Cancel"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                                <div className="flex items-center gap-4">
                                  <div className="flex flex-col">
                                    <span className="text-[10px] font-hud text-text-muted tracking-widest uppercase">Coins Reward</span>
                                    <input 
                                      type="number"
                                      className="w-20 bg-background-primary border border-border-base p-2 outline-none rounded text-xs font-hud text-accent"
                                      value={editTaskCoin}
                                      onChange={e => setEditTaskCoin(parseInt(e.target.value) || 0)}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <DatePicker 
                                      value={editTaskDeadline}
                                      onChange={setEditTaskDeadline}
                                      placeholder="Edit Deadline"
                                    />
                                  </div>
                                </div>
                              </form>
                            ) : (
                              <>
                                <p className={clsx(
                                  "text-sm font-hud transition-all uppercase tracking-widest flex items-center",
                                  task.completed ? "text-text-muted line-through" : "text-text-primary"
                                )}>
                                  <span className="mr-2 opacity-50">-</span>
                                  {task.title}
                                  <span className="ml-2 text-[10px] text-accent/50 font-hud">
                                    [{task.completed ? '1/1' : '0/1'}]
                                  </span>
                                </p>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-[9px] font-hud text-accent/70 tracking-widest uppercase">+{task.xpReward} XP</span>
                                  <span className="text-[9px] font-hud text-yellow-500/80 tracking-widest uppercase">+{task.coinReward || 0} COINS</span>
                                  <span className="text-[9px] font-hud text-text-muted tracking-widest uppercase">+{task.statReward} {(project.statArea || 'core').toUpperCase()}</span>
                                  {task.deadline && (
                                    <span className="text-[9px] font-hud text-red-400/80 tracking-widest uppercase flex items-center gap-1">
                                      <Calendar size={10} /> {task.deadline}
                                    </span>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          {!isEditing && (
                            <div className="flex items-center gap-1">
                              {!task.completed && (
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingTaskId(task.id);
                                    setEditTaskTitle(task.title);
                                    setEditTaskDeadline(task.deadline || '');
                                    setEditTaskCoin(task.coinReward || 0);
                                  }}
                                  className="w-10 h-10 flex items-center justify-center text-text-muted hover:text-accent opacity-0 group-hover:opacity-100 transition-all rounded-full hover:bg-accent/10 cursor-pointer"
                                  title="Edit Task"
                                >
                                  <Pencil size={18} />
                                </button>
                              )}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteProjectTask(project.id, task.id);
                                }}
                                className="w-10 h-10 flex items-center justify-center text-text-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-full hover:bg-red-500/10 cursor-pointer"
                              >
                                <Trash2 size={20} />
                              </button>
                            </div>
                          )}
                        </motion.div>
                      );
                      })}

                      {(!project.tasks || project.tasks.length === 0) && (
                        <div className="py-12 text-center border-2 border-dashed border-border-base/10 rounded-2xl">
                           <p className="text-[10px] font-hud text-text-muted tracking-[0.2em] uppercase">No active objectives assigned</p>
                        </div>
                      )}
                    </div>

                    {/* Add Task Form */}
                    <form onSubmit={handleAddTask} className="mt-8 bg-background-elevated/20 p-4 rounded-2xl border border-border-base/50 space-y-4 cursor-default">
                      <div className="flex items-center gap-4">
                        <input 
                          type="text"
                          placeholder="New Objective..."
                          className="flex-1 bg-transparent border-none outline-none text-sm font-hud text-text-primary placeholder:text-text-muted/50 uppercase tracking-widest cursor-text"
                          value={newTask.title}
                          onChange={e => setNewTask({...newTask, title: e.target.value})}
                        />
                        <div className="flex items-center gap-2 border-l border-border-base pl-4 cursor-default">
                          <div className="flex flex-col">
                              <span className="text-[11px] font-hud text-text-muted tracking-widest uppercase cursor-default">XP Reward</span>
                              <input 
                                type="number"
                                className="w-16 bg-transparent border-none outline-none text-sm font-hud text-accent font-bold cursor-text"
                                value={newTask.xp}
                                onChange={e => setNewTask({...newTask, xp: parseInt(e.target.value) || 0})}
                              />
                          </div>
                          <div className="flex flex-col border-l border-border-base pl-2">
                              <span className="text-[11px] font-hud text-text-muted tracking-widest uppercase cursor-default">Stat+</span>
                              <input 
                                type="number"
                                className="w-16 bg-transparent border-none outline-none text-sm font-hud text-accent font-bold cursor-text"
                                value={newTask.stat}
                                onChange={e => setNewTask({...newTask, stat: parseInt(e.target.value) || 0})}
                              />
                          </div>
                          <div className="flex flex-col border-l border-border-base pl-2">
                              <span className="text-[11px] font-hud text-text-muted tracking-widest uppercase cursor-default">Coins</span>
                              <input 
                                type="number"
                                className="w-16 bg-transparent border-none outline-none text-sm font-hud text-yellow-500 font-bold cursor-text"
                                value={newTask.coins}
                                onChange={e => setNewTask({...newTask, coins: parseInt(e.target.value) || 0})}
                              />
                          </div>
                        </div>
                        <button 
                          type="submit"
                          className="p-2 bg-accent/10 border border-accent/20 text-accent rounded-lg hover:bg-accent/20 transition-all self-start"
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                      {/* Deadline picker below the row */}
                      <DatePicker
                        value={newTask.deadline || ''}
                        onChange={(d) => setNewTask({...newTask, deadline: d})}
                        placeholder="Set deadline (optional)"
                      />
                    </form>
                  </div>

                  {/* Progress Summary Footer */}
                  <div className="mt-20 pt-10 border-t border-border-base/30 flex items-center justify-between opacity-70">
                     <div className="flex flex-col">
                        <span className="text-[9px] font-hud tracking-widest uppercase text-text-muted">PROJECT SYNCHRONIZATION</span>
                        <div className="flex items-center space-x-4 mt-2">
                           <div className="w-40 h-1 bg-background-elevated rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${project.progress}%` }}
                                className="h-full bg-accent shadow-[0_0_10px_var(--accent-glow)]" 
                              />
                           </div>
                           <span className="text-[11px] font-hud text-accent">{project.progress}%</span>
                        </div>
                     </div>
                     <div className="flex space-x-6">
                        <div className="flex flex-col items-end">
                           <span className="text-[9px] font-hud tracking-widest uppercase text-text-muted">FOCUS FIELD</span>
                           <span className="text-xs font-hud text-accent mt-1 tracking-widest">{project.statArea?.toUpperCase() || 'CORE'}</span>
                        </div>
                        <div className="flex flex-col items-end border-l border-border-base pl-6">
                           <span className="text-[9px] font-hud tracking-widest uppercase text-text-muted">TOTAL XP</span>
                           <span className="text-xs font-hud text-text-primary mt-1 tracking-widest">
                             {project.tasks?.reduce((acc, t) => acc + (t.completed ? t.xpReward : 0), 0)}
                           </span>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {project && (
        <EditProjectModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          project={project}
        />
      )}
    </>
  );
}
