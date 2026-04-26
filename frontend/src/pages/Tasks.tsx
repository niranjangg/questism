import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { Plus, X, Trash2, Sunrise, Target, Gift, Coins, CheckCircle2, MoreVertical, Calendar, Zap, Pencil, Check } from 'lucide-react';
import clsx from 'clsx';
import type { StatArea } from '../types/game';
import { DatePicker } from '../components/ui/DatePicker';

function DailyBoard() {
  const quests = useGameStore(state => state.quests) || [];
  const addQuest = useGameStore(state => state.addQuest);
  const updateQuest = useGameStore(state => state.updateQuest);
  const toggleQuestCompletion = useGameStore(state => state.toggleQuestCompletion);
  const deleteQuest = useGameStore(state => state.deleteQuest);

  const [newTask, setNewTask] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const dailies = quests.filter((q: any) => q.section === 'morning' || q.section === 'routine');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addQuest(newTask, 'morning', 'core');
    setNewTask('');
  };

  const startEdit = (questId: string, currentTitle: string) => {
    setEditingId(questId);
    setEditTitle(currentTitle);
  };

  const saveEdit = async (questId: string) => {
    if (!editTitle.trim()) return;
    await updateQuest(questId, { title: editTitle.trim() });
    setEditingId(null);
    setEditTitle('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  return (
    <div className="flex flex-col h-full bg-background-secondary rounded-2xl border border-border-base overflow-hidden relative group">
      <div className="p-4 border-b border-border-base bg-background-primary/50 flex items-center justify-between">
        <h2 className="text-lg font-display text-text-primary tracking-wider flex items-center uppercase">
          <Sunrise size={18} className="text-accent mr-3" /> Dailies
        </h2>
        <span className="text-[10px] bg-accent/20 text-accent px-2 py-1 rounded-full font-hud">
          {dailies.length}
        </span>
      </div>

      <div className="p-3 bg-background-elevated/30 border-b border-border-base">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input 
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a Daily..."
            className="flex-1 bg-background-primary border border-border-base focus:border-accent p-3 outline-none rounded-lg text-xs font-hud transition-all placeholder:normal-case placeholder:tracking-normal tracking-widest uppercase text-text-primary focus:shadow-[0_0_15px_var(--accent-glow)]"
          />
          <button type="submit" disabled={!newTask.trim()} className="p-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 disabled:opacity-50 transition-colors">
            <Plus size={16} />
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar" data-lenis-prevent>
        <AnimatePresence>
          {dailies.map(daily => (
            <motion.div
              layout
              key={daily.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={clsx(
                "group/item p-3 flex flex-col gap-2 rounded-xl transition-all duration-300 border relative",
                daily.completed
                  ? "bg-background-elevated/50 border-border-base opacity-60 grayscale"
                  : "bg-background-elevated border-accent/20 hover:border-accent shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:shadow-[0_0_20px_var(--accent-glow)] hover:scale-[1.02] hover:-translate-y-0.5 hover:z-50 mx-1"
              )}
            >
              <div className="flex items-start gap-3">
                <div 
                  className={clsx(
                    "w-5 h-5 flex items-center justify-center rounded border transition-colors shrink-0 cursor-pointer",
                    daily.completed ? "bg-accent border-accent text-background-primary" : "border-border-base"
                  )}
                  onClick={() => toggleQuestCompletion(daily.id)}
                >
                  {daily.completed && <CheckCircle2 size={12} strokeWidth={3} />}
                </div>
                <div className="flex-1 min-w-0">
                  {editingId === daily.id ? (
                    <form 
                      onSubmit={(e) => { e.preventDefault(); saveEdit(daily.id); }}
                      className="flex items-center gap-2"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); }}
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
                        onClick={cancelEdit}
                        className="p-1 text-text-muted hover:text-red-400 rounded transition-colors"
                        title="Cancel"
                      >
                        <X size={14} />
                      </button>
                    </form>
                  ) : (
                    <>
                      <p className={clsx(
                        "text-sm font-hud uppercase tracking-widest leading-tight transition-all",
                        daily.completed ? "text-text-muted line-through" : "text-text-primary group-hover/item:text-accent"
                      )}>
                        {daily.title}
                      </p>
                      <p className="text-[9px] text-text-muted mt-1 font-hud tracking-widest">+ {daily.xpReward || 10} XP / + 1 Coin</p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!daily.completed && editingId !== daily.id && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); startEdit(daily.id, daily.title); }}
                      className="opacity-40 group-hover/item:opacity-100 w-10 h-10 flex items-center justify-center text-text-muted hover:text-accent transition-all rounded-full hover:bg-accent/10 hover:scale-110 cursor-pointer"
                      title="Edit Daily"
                    >
                      <Pencil size={18} />
                    </button>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteQuest(daily.id); }}
                    className="opacity-40 group-hover/item:opacity-100 w-10 h-10 flex items-center justify-center text-text-muted hover:text-red-500 transition-all rounded-full hover:bg-red-500/10 hover:scale-110 cursor-pointer"
                    title="Delete Daily"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TodoBoard() {
  const todos = useGameStore(state => state.todos) || [];
  const addTodo = useGameStore(state => state.addTodo);
  const updateTodo = useGameStore(state => state.updateTodo);
  const toggleTodoCompletion = useGameStore(state => state.toggleTodoCompletion);
  const deleteTodo = useGameStore(state => state.deleteTodo);

  const projects = useGameStore(state => state.projects) || [];
  const toggleProjectTask = useGameStore(state => state.toggleProjectTask);
  const deleteProjectTask = useGameStore(state => state.deleteProjectTask);

  const [newTask, setNewTask] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addTodo({
      title: newTask,
      xpReward: 15,
      coinReward: 1,
      deadline: newDeadline || undefined
    });
    setNewTask('');
    setNewDeadline('');
  };

  const startEdit = (taskId: string, currentTitle: string) => {
    setEditingId(taskId);
    setEditTitle(currentTitle);
  };

  const saveEdit = async (taskId: string) => {
    if (!editTitle.trim()) return;
    await updateTodo(taskId, { title: editTitle.trim() });
    setEditingId(null);
    setEditTitle('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  // Combine standalone todos with project tasks that have deadlines
  const projectTasksWithDeadlines = projects.flatMap(p => 
    (p.tasks || []).filter(t => t.deadline).map(t => ({
      ...t,
      projectId: p.id,
      projectTitle: p.title,
      isProjectTask: true
    }))
  );

  const allTasks = [
    ...todos.map(t => ({ ...t, isProjectTask: false })),
    ...projectTasksWithDeadlines
  ].sort((a, b) => {
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  return (
    <div className="flex flex-col h-full bg-background-secondary rounded-2xl border border-border-base overflow-hidden relative group">
      <div className="p-4 border-b border-border-base bg-background-primary/50 flex items-center justify-between">
        <h2 className="text-lg font-display text-text-primary tracking-wider flex items-center uppercase">
          <Target size={18} className="text-accent mr-3" /> To Do's
        </h2>
        <span className="text-[10px] bg-accent/20 text-accent px-2 py-1 rounded-full font-hud">
          {todos.filter(t => !t.completed).length}
        </span>
      </div>

      <div className="p-3 bg-background-elevated/30 border-b border-border-base space-y-2">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input 
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a To Do..."
            className="flex-1 bg-background-primary border border-border-base focus:border-accent p-3 outline-none rounded-lg text-xs font-hud transition-all placeholder:normal-case placeholder:tracking-normal tracking-widest uppercase text-text-primary focus:shadow-[0_0_15px_var(--accent-glow)]"
          />
          <button type="submit" disabled={!newTask.trim()} className="p-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 disabled:opacity-50 transition-colors">
            <Plus size={16} />
          </button>
        </form>
        <DatePicker
          value={newDeadline}
          onChange={setNewDeadline}
          placeholder="Set deadline (optional)"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar" data-lenis-prevent>
        <AnimatePresence>
          {allTasks.map(task => (
            <motion.div
              layout
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={clsx(
                "group/item p-3 flex flex-col gap-2 rounded-xl transition-all duration-300 border relative",
                task.completed
                  ? "bg-background-elevated/50 border-border-base opacity-60 grayscale"
                  : "bg-background-elevated border-accent/20 hover:border-accent shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:shadow-[0_0_20px_var(--accent-glow)] hover:scale-[1.02] hover:-translate-y-0.5 hover:z-50 mx-1"
              )}
            >
              <div className="flex items-start gap-3">
                <div 
                  className={clsx(
                    "w-5 h-5 flex items-center justify-center rounded border transition-colors shrink-0 cursor-pointer",
                    task.completed ? "bg-accent border-accent text-background-primary" : "border-border-base"
                  )}
                  onClick={() => task.isProjectTask ? toggleProjectTask(task.projectId!, task.id) : toggleTodoCompletion(task.id)}
                >
                  {task.completed && <CheckCircle2 size={12} strokeWidth={3} />}
                </div>
                <div className="flex-1 min-w-0">
                  {editingId === task.id ? (
                    <form 
                      onSubmit={(e) => { e.preventDefault(); saveEdit(task.id); }}
                      className="flex items-center gap-2"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); }}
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
                        onClick={cancelEdit}
                        className="p-1 text-text-muted hover:text-red-400 rounded transition-colors"
                        title="Cancel"
                      >
                        <X size={14} />
                      </button>
                    </form>
                  ) : (
                    <>
                      <p className={clsx(
                        "text-sm font-hud uppercase tracking-widest leading-tight transition-all",
                        task.completed ? "text-text-muted line-through" : "text-text-primary group-hover/item:text-accent"
                      )}>
                        {task.title}
                      </p>
                    
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {task.isProjectTask && (
                          <span className="text-[8px] font-hud text-accent bg-accent/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Zap size={8} /> {task.projectTitle}
                          </span>
                        )}
                        {task.deadline && (
                          <span className="text-[9px] font-hud text-red-400/80 tracking-widest uppercase flex items-center gap-1">
                            <Calendar size={10} /> {task.deadline}
                          </span>
                        )}
                      </div>

                      <p className="text-[9px] text-text-muted mt-1 font-hud tracking-widest">
                        + {task.xpReward} XP { !task.isProjectTask && `/ + ${(task as any).coinReward} Coin${(task as any).coinReward !== 1 ? 's' : ''}` }
                      </p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!task.isProjectTask && !task.completed && editingId !== task.id && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); startEdit(task.id, task.title); }}
                      className="opacity-40 group-hover/item:opacity-100 w-10 h-10 flex items-center justify-center text-text-muted hover:text-accent transition-all rounded-full hover:bg-accent/10 hover:scale-110 cursor-pointer"
                      title="Edit"
                    >
                      <Pencil size={18} />
                    </button>
                  )}
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      task.isProjectTask ? deleteProjectTask(task.projectId!, task.id) : deleteTodo(task.id); 
                    }}
                    className="opacity-40 group-hover/item:opacity-100 w-10 h-10 flex items-center justify-center text-text-muted hover:text-red-500 transition-all rounded-full hover:bg-red-500/10 hover:scale-110 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function RewardsBoard() {
  const rewards = useGameStore(state => state.rewards) || [];
  const character = useGameStore(state => state.character) || {};
  const addReward = useGameStore(state => state.addReward);
  const buyReward = useGameStore(state => state.buyReward);
  const deleteReward = useGameStore(state => state.deleteReward);

  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardCost, setNewRewardCost] = useState(10);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRewardTitle.trim()) return;
    addReward({
      title: newRewardTitle,
      cost: newRewardCost
    });
    setNewRewardTitle('');
    setNewRewardCost(10);
  };

  const coins = character.coins || 0;

  return (
    <div className="flex flex-col h-full bg-background-secondary rounded-2xl border border-border-base overflow-hidden relative group">
      <div className="p-4 border-b border-border-base bg-background-primary/50 flex items-center justify-between">
        <h2 className="text-lg font-display text-text-primary tracking-wider flex items-center uppercase">
          <Gift size={18} className="text-accent mr-3" /> Rewards
        </h2>
        <div className="flex items-center gap-2 bg-yellow-500/20 px-3 py-1 rounded-full border border-yellow-500/30">
          <Coins size={14} className="text-yellow-500" />
          <span className="text-xs font-hud text-yellow-500 tracking-widest">{coins}</span>
        </div>
      </div>

      <div className="p-3 bg-background-elevated/30 border-b border-border-base">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input 
            type="text"
            value={newRewardTitle}
            onChange={(e) => setNewRewardTitle(e.target.value)}
            placeholder="Add a Reward..."
            className="flex-1 min-w-[50%] bg-background-primary border border-border-base focus:border-accent p-2 outline-none rounded-lg text-xs font-hud transition-colors placeholder:normal-case placeholder:tracking-normal tracking-widest uppercase text-text-primary"
          />
          <div className="flex items-center bg-background-primary border border-border-base rounded-lg p-2 gap-1 focus-within:border-accent shrink-0">
             <Coins size={12} className="text-yellow-500" />
             <input 
               type="number"
               min="1"
               value={newRewardCost}
               onChange={(e) => setNewRewardCost(parseInt(e.target.value) || 0)}
               className="w-10 bg-transparent border-none outline-none text-xs font-hud text-text-primary text-center"
             />
          </div>
          <button type="submit" disabled={!newRewardTitle.trim()} className="p-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 disabled:opacity-50 transition-colors shrink-0">
            <Plus size={16} />
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar" data-lenis-prevent>
        <AnimatePresence>
          {rewards.map(reward => {
            const canAfford = coins >= reward.cost;
            return (
              <motion.div
                layout
                key={reward.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={clsx(
                  "group/item p-3 flex flex-col gap-2 rounded-xl transition-all duration-300 border relative",
                  canAfford 
                    ? "bg-background-elevated border-yellow-500/30 hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:scale-[1.02] hover:-translate-y-0.5 hover:z-50 mx-1 cursor-pointer" 
                    : "bg-background-elevated/20 border-border-base opacity-40 cursor-not-allowed"
                )}
                onClick={() => {
                  if (canAfford) {
                    if (confirm(`Purchase "${reward.title}" for ${reward.cost} coins?`)) {
                      buyReward(reward.id);
                    }
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className={clsx(
                      "text-sm font-hud uppercase tracking-widest leading-tight transition-all",
                      canAfford ? "text-text-primary group-hover/item:text-yellow-500" : "text-text-muted"
                    )}>
                      {reward.title}
                    </p>
                    {reward.description && (
                      <p className="text-[10px] text-text-secondary mt-1 font-body">{reward.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="flex items-center gap-1 text-[10px] font-hud tracking-widest text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded">
                      <Coins size={10} /> {reward.cost}
                    </span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteReward(reward.id); }}
                      className="opacity-40 group-hover/item:opacity-100 p-1 text-text-muted hover:text-red-500 transition-all rounded hover:bg-red-500/10 hover:scale-110"
                      title="Delete Reward"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function Tasks() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 md:p-8 max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col"
    >
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display text-text-primary tracking-wider mb-2 uppercase flex items-center">
          <Target className="text-accent mr-3" size={32} />
          System Directives
        </h1>
        <p className="text-sm font-hud text-text-secondary tracking-widest uppercase">
          Manage your daily routines, one-off objectives, and earn system rewards.
        </p>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        <div className="h-full min-h-[300px]">
          <DailyBoard />
        </div>
        <div className="h-full min-h-[300px]">
          <TodoBoard />
        </div>
        <div className="h-full min-h-[300px]">
          <RewardsBoard />
        </div>
      </div>
    </motion.div>
  );
}
