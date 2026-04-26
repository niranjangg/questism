import { create } from 'zustand';
import { apiFetch } from '../lib/api';
import type { CharacterState, Stats, Energy, Quest, ProjectQuest, StatArea, ProjectTask, ActivityPoint, Todo, Reward } from '../types/game';
import { defaultCharacter, defaultStats, defaultEnergy, defaultQuests, defaultProjects, defaultActivityData, defaultTodos, defaultRewards } from '../data/seedData';

export interface GameStore {
  character: CharacterState;
  stats: Stats;
  energy: Energy;
  quests: Quest[];
  projects: ProjectQuest[];
  todos: Todo[];
  rewards: Reward[];
  theme: 'green' | 'red' | 'blue' | 'pink';
  activeProjectId: string | null;
  activityLog: ActivityPoint[];
  dailyStreak: number;
  dailyTasksCompleted: number;
  lastCheckDate: string | null;
  isInitialized: boolean;
  systemMessage: { text: string; type: 'info' | 'error' | 'warning' } | null;
  setSystemMessage: (message: { text: string; type: 'info' | 'error' | 'warning' } | null) => void;

  setTheme: (theme: 'green' | 'red' | 'blue' | 'pink') => void;
  setActiveProject: (projectId: string | null) => void;
  syncState: (data: any) => void;

  toggleQuestCompletion: (questId: string) => Promise<void>;
  addQuest: (title: string, section: Quest['section'], stat?: StatArea, xp?: number, statReward?: number, coinReward?: number) => Promise<void>;
  updateQuest: (questId: string, updates: Partial<Quest>) => Promise<void>;
  deleteQuest: (questId: string) => Promise<void>;

  addProject: (project: Omit<ProjectQuest, 'id' | 'progress' | 'tasks'>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  toggleProjectTask: (projectId: string, taskId: string) => Promise<void>;
  addProjectTask: (projectId: string, task: Omit<ProjectTask, 'id' | 'completed'>) => Promise<void>;
  updateProjectTask: (projectId: string, taskId: string, updates: Partial<ProjectTask>) => Promise<void>;
  deleteProjectTask: (projectId: string, taskId: string) => Promise<void>;

  addTodo: (todo: Omit<Todo, 'id' | 'completed'>) => Promise<void>;
  updateTodo: (todoId: string, updates: Partial<Todo>) => Promise<void>;
  toggleTodoCompletion: (todoId: string) => Promise<void>;
  deleteTodo: (todoId: string) => Promise<void>;

  addReward: (reward: Omit<Reward, 'id'>) => Promise<void>;
  buyReward: (rewardId: string) => Promise<void>;
  deleteReward: (rewardId: string) => Promise<void>;

  completeDailyTask: () => Promise<void>;
  resetDailyStreak: () => Promise<void>;
  checkEndOfDay: () => Promise<void>;
  updateCharacter: (updates: Partial<CharacterState>) => Promise<void>;
  updateProject: (projectId: string, updates: Partial<ProjectQuest>) => Promise<void>;
  updateStats: (updates: Partial<Stats>) => Promise<void>;
  resetProgress: () => Promise<void>;
  respawn: () => Promise<void>;
}

export const useGameStore = create<GameStore>()((set) => ({
  character: defaultCharacter,
  stats: defaultStats,
  energy: defaultEnergy,
  quests: defaultQuests,
  projects: defaultProjects,
  todos: defaultTodos,
  rewards: defaultRewards,
  theme: 'green',
  activeProjectId: null,
  activityLog: defaultActivityData,
  dailyStreak: 0,
  dailyTasksCompleted: 0,
  lastCheckDate: null,
  isInitialized: false,
  systemMessage: null,
  setSystemMessage: (message) => set({ systemMessage: message }),
  setTheme: (theme) => {
    set({ theme });
  },
  setActiveProject: (activeProjectId) => set({ activeProjectId }),

  syncState: (data) => {
    if (!data) return;
    set((state) => {
      const charData = data.character || {};
      const userData = data.user || {};

      // apiFetch already converts snake_case to camelCase
      const mappedCharacter = {
        ...state.character,
        ...charData,
        name: charData.displayName || state.character.name,
        avatarUrl: charData.avatarUrl || state.character.avatarUrl,
        email: userData.email || state.character.email,
      };


      if (data.message) {
        set({ systemMessage: { text: data.message, type: data.hpDeducted > 0 ? 'warning' : 'info' } });
      }

      return {
        ...state,
        character: mappedCharacter,
        stats: data.stats || state.stats,
        energy: data.energy || state.energy,
        quests: data.quests || state.quests,
        projects: data.projects || state.projects,
        todos: data.todos || state.todos,
        rewards: data.rewards || state.rewards,
        activeProjectId: state.activeProjectId,
        isInitialized: true,
        activityLog: data.activityLog || state.activityLog,
        dailyStreak: charData.dailyStreak !== undefined ? charData.dailyStreak : state.dailyStreak,
      };
    });
  },

  toggleQuestCompletion: async (questId) => {
    const fullState = await apiFetch(`/quests/${questId}/toggle`, {
      method: 'PATCH',
    });
    if (fullState) useGameStore.getState().syncState(fullState);
  },
  addQuest: async (title, section, stat, xp, statReward, coinReward) => {
    try {
      const tags = stat ? [{ label: stat.toUpperCase(), stat: stat.toLowerCase() }] : [];
      const res = await apiFetch('/quests', {
        method: 'POST',
        body: JSON.stringify({ 
          title, 
          section, 
          tags, 
          xpReward: xp || 10, 
          statReward: statReward || 1, 
          coinReward: coinReward || 5 
        }),
      });
      
      if (res) {
        // Refresh full state to get the new quest with its DB ID
        const fullState = await apiFetch('/me');
        if (fullState) useGameStore.getState().syncState(fullState);
      }
    } catch (err) {
      console.error('Failed to add quest:', err);
      useGameStore.getState().setSystemMessage({ text: 'Failed to initiate quest protocol.', type: 'error' });
    }
  },
  updateQuest: async (questId, updates) => {
    const res = await apiFetch(`/quests/${questId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    if (res) useGameStore.getState().syncState(res);
  },
  deleteQuest: async (questId) => {
    await apiFetch(`/quests/${questId}`, { method: 'DELETE' });
    const fullState = await apiFetch('/me');
    if (fullState) useGameStore.getState().syncState(fullState);
  },

  addProject: async (project) => {
    await apiFetch('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  deleteProject: async (projectId) => {
    await apiFetch(`/projects/${projectId}`, { method: 'DELETE' });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  toggleProjectTask: async (projectId, taskId) => {
    const res = await apiFetch(`/projects/${projectId}/tasks/${taskId}/toggle`, { method: 'PATCH' });
    if (res) useGameStore.getState().syncState(res);
  },
  addProjectTask: async (projectId, task) => {
    await apiFetch(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(task),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  updateProjectTask: async (projectId, taskId, updates) => {
    await apiFetch(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  deleteProjectTask: async (projectId, taskId) => {
    await apiFetch(`/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },

  addTodo: async (todo) => {
    await apiFetch('/todos', {
      method: 'POST',
      body: JSON.stringify(todo),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  updateTodo: async (todoId, updates) => {
    const res = await apiFetch(`/todos/${todoId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    if (res) useGameStore.getState().syncState(res);
  },
  toggleTodoCompletion: async (todoId) => {
    const res = await apiFetch(`/todos/${todoId}/toggle`, { method: 'PATCH' });
    if (res) useGameStore.getState().syncState(res);
  },
  deleteTodo: async (todoId) => {
    await apiFetch(`/todos/${todoId}`, { method: 'DELETE' });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },

  addReward: async (reward) => {
    await apiFetch('/rewards', {
      method: 'POST',
      body: JSON.stringify(reward),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },
  buyReward: async (rewardId) => {
    const res = await apiFetch(`/rewards/${rewardId}/buy`, { method: 'POST' });
    if (res) useGameStore.getState().syncState(res);
  },
  deleteReward: async (rewardId) => {
    await apiFetch(`/rewards/${rewardId}`, { method: 'DELETE' });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },


  completeDailyTask: async () => {
    const res = await apiFetch('/activity/daily-task', { method: 'POST' });
    if (res) useGameStore.getState().syncState(res);
  },

  resetDailyStreak: async () => {
    const res = await apiFetch('/activity/reset-streak', { method: 'POST' });
    if (res) useGameStore.getState().syncState(res);
  },

  checkEndOfDay: async () => {
    const res = await apiFetch('/daily-check', { method: 'POST' });
    if (res) useGameStore.getState().syncState(res);
  },

  updateCharacter: async (updates) => {
    // Map frontend keys to backend snake_case
    const payload: any = { ...updates };
    if (updates.name) {
      payload.display_name = updates.name;
      delete payload.name;
    }
    if (updates.avatarUrl) {
      payload.avatar_url = updates.avatarUrl;
      delete payload.avatarUrl;
    }

    await apiFetch('/me/character', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    // Refresh full state to be sure
    const fullState = await apiFetch('/me');
    if (fullState) useGameStore.getState().syncState(fullState);
  },

  updateProject: async (projectId, updates) => {
    await apiFetch(`/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const res = await apiFetch('/me');
    if (res) useGameStore.getState().syncState(res);
  },

  updateStats: async (updates) => {
    await apiFetch('/stats', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const fullState = await apiFetch('/me');
    if (fullState) useGameStore.getState().syncState(fullState);
  },

  resetProgress: async () => {
    const confirmed = window.confirm("Are you sure? This will wipe ALL progress.");
    if (!confirmed) return;

    await apiFetch('/me/reset', { method: 'POST' });
    window.location.reload(); // Hard refresh to reset all states
  },

  respawn: async () => {
    const fullState = await apiFetch('/me/respawn', { method: 'POST' });
    if (fullState) useGameStore.getState().syncState(fullState);
  },
}));
