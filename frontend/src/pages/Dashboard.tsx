import { motion } from 'framer-motion';
import { CharacterPanel } from '../components/dashboard/CharacterPanel';
import { CharacterRadarChart } from '../components/dashboard/CharacterRadarChart';
import { XPProgressPanel } from '../components/dashboard/XPProgressPanel';
import { QuestBoard } from '../components/dashboard/QuestBoard';
import { StatsPanel } from '../components/dashboard/StatsPanel';

import { DailyLogChart } from '../components/dashboard/DailyLogChart';

import { GachaRolls } from '../components/gamification/GachaRolls';

const pageVariants = {
  initial: { opacity: 0, y: 20, filter: 'blur(10px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
  exit: { opacity: 0, y: -20, filter: 'blur(10px)' }
};

export function Dashboard() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-10"
    >
      <div className="lg:col-span-3 space-y-4 flex flex-col">
        <CharacterPanel />
        <div className="flex-1">
          <StatsPanel />
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4 flex flex-col">
        <CharacterRadarChart />

        <DailyLogChart />
      </div>

      <div className="lg:col-span-3 space-y-4 flex flex-col h-full">
        <XPProgressPanel />
        <div className="flex-1">
          <QuestBoard />
        </div>
        <GachaRolls />
      </div>
    </motion.div>
  );
}
