import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { testConnection } from './db/pool.js';
import errorHandler from './middleware/errorHandler.js';

// Route modules
import authRoutes from './routes/auth.js';
import meRoutes from './routes/me.js';
import characterRoutes from './routes/character.js';
import statsRoutes from './routes/stats.js';
import { energyRouter as energyRoutes } from './routes/stats.js';
import questsRoutes from './routes/quests.js';
import projectsRoutes from './routes/projects.js';
import todosRoutes from './routes/todos.js';
import rewardsRoutes from './routes/rewards.js';
import activityRoutes from './routes/activity.js';
import dailyCheckRoutes from './routes/dailyCheck.js';

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/me', meRoutes);
app.use('/api/me/character', characterRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/energy', energyRoutes);
app.use('/api/quests', questsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/todos', todosRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/daily-check', dailyCheckRoutes);

// Health check (unauthenticated)
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ── Error handler (must be last) ────────────────────────────
app.use(errorHandler);

// ── Start ───────────────────────────────────────────────────
async function start() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`[Questism API] Listening on port ${PORT}`);
  });
}

start();
