import { Router } from 'express';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { getFullGameState } from './me.js';
import { awardXP } from '../utils/gamification.js';

const router = Router();

// --------------- POST /api/activity/daily-task ---------------
// Increment daily tasks completed and award XP based on streak
router.post('/daily-task', auth, async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const userId = req.userId;

    // 1. Fetch character
    const { rows: charRows } = await client.query(
      'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
      [userId]
    );
    const character = charRows[0];

    const now = new Date();
    const today = now.toLocaleDateString('en-CA');
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = yesterday.toLocaleDateString('en-CA');

    // Check if already claimed today
    let lastCheckStr = character.last_check_date;
    if (lastCheckStr instanceof Date) {
      lastCheckStr = lastCheckStr.toLocaleDateString('en-CA');
    } else if (lastCheckStr) {
      lastCheckStr = String(lastCheckStr).slice(0, 10);
    }

    if (lastCheckStr === today && (character.daily_tasks_completed || 0) > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: true, message: 'Daily task already claimed for today.' });
    }

    // 2. Streak logic: If it's a new day, increment the streak
    let newStreak = character.daily_streak || 0;
    
    // Only "up" the streak if we haven't checked in today yet
    if (lastCheckStr !== today) {
      if (lastCheckStr === yesterdayStr) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
      
      // Reset daily tasks for the new day
      character.daily_tasks_completed = 0;

      // Reset daily quests as well since this is effectively a check-in
      await client.query(
        `UPDATE quests SET completed = false
         WHERE user_id = $1 AND section IN ('morning', 'evening', 'routine')`,
        [userId]
      );
    }

    // 3. Award XP based on the (potentially new) streak
    const xpAward = (newStreak || 0) * 10 || 10;
    
    awardXP(character, xpAward);
    character.daily_tasks_completed = (character.daily_tasks_completed || 0) + 1;

    // 4. Update character
    await client.query(
      `UPDATE character_profiles 
       SET current_xp = $1, level = $2, xp_to_next_level = $3, rank = $4, daily_tasks_completed = $5, daily_streak = $6, last_check_date = $7
       WHERE user_id = $8`,
      [character.current_xp, character.level, character.xp_to_next_level, character.rank, character.daily_tasks_completed, newStreak, today, userId]
    );

    // 4. Log XP in activity_log
    const yearMonthForLog = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    const dayForLog = now.getUTCDate();

    await client.query(
      `INSERT INTO activity_log (user_id, year_month, day, xp)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, year_month, day)
       DO UPDATE SET xp = activity_log.xp + EXCLUDED.xp`,
      [userId, yearMonthForLog, dayForLog, xpAward]
    );

    await client.query('COMMIT');

    const state = await getFullGameState(userId);
    return res.json(state);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

// --------------- POST /api/activity/reset-streak ---------------
router.post('/reset-streak', auth, async (req, res, next) => {
  try {
    await pool.query(
      'UPDATE character_profiles SET daily_streak = 0 WHERE user_id = $1',
      [req.userId]
    );
    const state = await getFullGameState(req.userId);
    return res.json(state);
  } catch (err) {
    next(err);
  }
});

export default router;
