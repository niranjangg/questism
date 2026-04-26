import { motion } from 'framer-motion';
import { ProjectQuestGrid } from '../components/quests/ProjectQuestGrid';

const pageVariants = {
  initial: { opacity: 0, y: 20, filter: 'blur(10px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
  exit: { opacity: 0, y: -20, filter: 'blur(10px)' }
};

export function Quests() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="pb-20"
    >
      <ProjectQuestGrid />
    </motion.div>
  );
}
