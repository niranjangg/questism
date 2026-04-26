export type StatArea = 'physical' | 'psyche' | 'intellect' | 'craft' | 'spiritual' | 'core';

export interface QuestTag {
  label: string;
  stat: StatArea;
}

export interface Quest {
  id: string;
  title: string;
  tags: QuestTag[];
  completed: boolean;
  xpReward?: number;
  statReward?: number;
  section: 'morning' | 'evening' | 'routine' | 'pending';
  priority?: 'urgent' | 'main' | 'side';
  coinReward?: number;
}


export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
  xpReward: number;
  statReward: number;
  deadline?: string;
  coinReward?: number;
}

export interface ProjectQuest {
  id: string;
  title: string;
  subStat: string;
  category: string;
  progress: number;
  coverImage: string;
  statArea?: StatArea;
  icon?: string;
  description?: string;
  tasks?: ProjectTask[];
}

export interface BossAttack {
  id: string;
  text: string;
  completed: boolean;
}

export interface Boss {
  name: string;
  goal: string;
  startDate: string;
  description: string;
  abilities: string[];
  strategy: string[];
  maxHP: number;
  currentDamage: number;
  attacks: BossAttack[];
}

export interface CharacterState {
  name: string;
  username: string;
  email: string;
  bio: string;
  level: number;
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Z';
  currentXp: number;
  xpToNextLevel: number;
  arc: string;
  avatarUrl: string;
  coins: number;
}

export interface Stats {
  physical: number;
  psyche: number;
  intellect: number;
  craft: number;
  spiritual: number;
  core: number;
}

export interface Energy {
  hp: number;
  mood: number;
  concentration: number;
  motivation: number;
}

export interface ActivityPoint {
  day: number;
  xp: number;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  xpReward: number;
  coinReward: number;
  deadline?: string;
}

export interface Reward {
  id: string;
  title: string;
  description?: string;
  cost: number;
  icon?: string;
}
