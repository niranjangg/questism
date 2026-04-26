import type { Boss, CharacterState, Energy, ProjectQuest, Quest, Stats, ActivityPoint } from '../types/game';

export const defaultCharacter: CharacterState = {
  name: "Shadow Monarch",
  username: "shadowmonarch",
  email: "monarch@system.com",
  bio: "Their story remains unwritten in the chronicles of the System, waiting for the next great awakening.",
  level: 0,
  rank: 'E',
  currentXp: 0,
  xpToNextLevel: 100,
  arc: 'Freedom',
  avatarUrl: 'https://images.unsplash.com/photo-1544502062-f82887f03d1c?auto=format&fit=crop&q=80&w=200',
  coins: 60
};

export const defaultStats: Stats = {
  physical: 0,
  psyche: 0,
  intellect: 0,
  craft: 0,
  spiritual: 0,
  core: 0,
};

export const defaultEnergy: Energy = { hp: 100, mood: 0, concentration: 0, motivation: 0 };

export const defaultTodos = [
  {
    id: "t1",
    title: "Finish Creative Project",
    description: "Tap to specify the name of your project",
    completed: false,
    xpReward: 20,
    coinReward: 1
  },
  {
    id: "t2",
    title: "Engage in a fun activity",
    description: "Tap to specify what you plan to do!",
    completed: false,
    xpReward: 10,
    coinReward: 1
  }
];

export const defaultRewards = [
  {
    id: "r1",
    title: "Reward yourself",
    description: "Watch TV, play a game, eat a treat, it's up to you!",
    cost: 10
  }
];

export const defaultQuests: Quest[] = [
  { id: '1', title: 'Get up at 7:30 am', completed: true, tags: [{ label: 'Self-discipline', stat: 'core' }], section: 'morning' },
  { id: '2', title: 'Core workout', completed: true, tags: [{ label: 'Strength', stat: 'physical' }], section: 'morning' },
  { id: '3', title: 'Morning Pages', completed: true, tags: [{ label: 'Insights', stat: 'intellect' }], section: 'morning' },
  { id: '4', title: 'Meditate', completed: false, tags: [{ label: 'Inner Peace', stat: 'spiritual' }], section: 'morning' },
  { id: '5', title: 'Vision Board', completed: true, tags: [{ label: 'Mindset', stat: 'psyche' }], section: 'morning' },
];

export const defaultProjects: ProjectQuest[] = [
  { 
    id: 'p1', 
    title: 'Business Model Development (BMD)', 
    subStat: 'Business', 
    category: 'Finance', 
    progress: 25, 
    coverImage: 'https://images.unsplash.com/photo-1554200876-56c2f25224fa?auto=format&fit=crop&q=80&w=1200', 
    statArea: 'intellect', 
    icon: 'Briefcase',
    description: 'A comprehensive study of business mechanics, value propositions, and market scaling strategies.',
    tasks: [
      { id: 't1', title: 'Refine Value Proposition', completed: true, xpReward: 50, statReward: 10 },
      { id: 't2', title: 'Market Analysis Report', completed: false, xpReward: 100, statReward: 20 },
      { id: 't3', title: 'Revenue Stream Modeling', completed: false, xpReward: 75, statReward: 15 },
      { id: 't4', title: 'Investor Pitch Prep', completed: false, xpReward: 150, statReward: 30 }
    ]
  },
  { id: 'p2', title: 'Learn Japanese', subStat: 'Languages', category: 'Courses', progress: 0, coverImage: 'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&q=80&w=1200', statArea: 'intellect', icon: 'Languages', tasks: [] },
  { id: 'p3', title: 'Crochet', subStat: 'Hobbies', category: 'Hobbies', progress: 0, coverImage: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&q=80&w=1200', statArea: 'craft', icon: 'Scissors', tasks: [] },
  { id: 'p4', title: 'Read', subStat: 'Knowledge', category: 'Books', progress: 0, coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=1200', statArea: 'intellect', icon: 'BookOpen', tasks: [] },
  { id: 'p5', title: 'Practice Guitar', subStat: 'Hobbies', category: 'Hobbies', progress: 0, coverImage: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&q=80&w=1200', statArea: 'craft', icon: 'Music', tasks: [] },
  { id: 'p6', title: 'Increase Aura', subStat: 'Charisma', category: 'Self', progress: 0, coverImage: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=1200', statArea: 'psyche', icon: 'Sparkles', tasks: [] },
  { id: 'p7', title: 'Learn Coding', subStat: 'Skillsets', category: 'Courses', progress: 0, coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1200', statArea: 'intellect', icon: 'Code', tasks: [] },
];

export const defaultBoss: Boss = {
  name: 'Nyxbane: Dream Reaper',
  goal: 'Claim Back Desire',
  startDate: '28th September, 2024',
  description: 'Once a protector of dreams, Nyxbane was twisted by the overwhelming despair of mortals who gave up on their aspirations. Now, he roams the subconscious, feeding on procrastination, forgotten goals, and the slow decay of willpower.',
  abilities: ['Dream Erosion', 'Induces Self-Doubt', 'Drains Time', 'Weakens Willpower & Resilience', 'Represses True Self'],
  strategy: ['Recall your Goals and Values', 'Practice Positive Self-talks', 'Time Block Work Session [2 Hrs]', 'Trust the Process...', 'Persist!'],
  maxHP: 100,
  currentDamage: 0,
  attacks: [{ id: 'a1', text: 'To-do', completed: false }]
};

const getDaysInCurrentMonth = () => {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

export const defaultActivityData: ActivityPoint[] = Array.from({ length: getDaysInCurrentMonth() }, (_, i) => ({
  day: i + 1,
  xp: 0
}));
