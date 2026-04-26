import { Router } from 'express';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { getFullGameState } from './me.js';

const router = Router();

// --------------- POST /api/daily-check ---------------

router.post('/', auth, async (req, res, next) => {
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Fetch character
      const { rows: charRows } = await client.query(
        'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
        [req.userId],
      );
      const character = charRows[0];

      // 2. Today (Local Date string YYYY-MM-DD)
      const now = new Date();
      // Using a locale that gives YYYY-MM-DD or manually building it
      const today = now.toLocaleDateString('en-CA'); 

      // 3. Already checked?
      if (character.last_check_date) {
        // last_check_date might be a Date object or a string from the DB
        let lastCheck = character.last_check_date;
        if (lastCheck instanceof Date) {
          lastCheck = lastCheck.toLocaleDateString('en-CA');
        } else {
          lastCheck = String(lastCheck).slice(0, 10);
        }

        if (lastCheck === today) {
          const state = await getFullGameState(req.userId, client);
          await client.query('ROLLBACK');
          return res.status(200).json({
            ...state,
            alreadyChecked: true,
            message: 'Already checked in today.',
          });
        }
      }

      // 4. New day logic
      // a. Streak calculation
      let newStreak = character.daily_streak || 0;
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      const yesterdayStr = yesterday.toLocaleDateString('en-CA');

      if (!character.last_check_date) {
        newStreak = 1;
      } else {
        let lastCheckStr = character.last_check_date;
        if (lastCheckStr instanceof Date) {
          lastCheckStr = lastCheckStr.toLocaleDateString('en-CA');
        } else {
          lastCheckStr = String(lastCheckStr).slice(0, 10);
        }

        if (lastCheckStr === yesterdayStr) {
          newStreak += 1;
        } else {
          // Missed a day or more
          newStreak = 1;
        }
      }

      // b. Count missed morning quests
      const { rows: missedRows } = await client.query(
        `SELECT COUNT(*)::int AS count FROM quests
         WHERE user_id = $1 AND section = 'morning' AND completed = false`,
        [req.userId],
      );
      const missedMorningCount = missedRows[0].count;

      // c. Deduct HP
      const hpDeducted = missedMorningCount * 5;

      const { rows: energyRows } = await client.query(
        'SELECT * FROM energy WHERE user_id = $1 FOR UPDATE',
        [req.userId],
      );
      const energy = energyRows[0];
      energy.hp = Math.max(0, energy.hp - hpDeducted);

      // d. Update energy
      await client.query('UPDATE energy SET hp = $1 WHERE user_id = $2', [energy.hp, req.userId]);

      // e. Reset daily quests
      await client.query(
        `UPDATE quests SET completed = false
         WHERE user_id = $1 AND section IN ('morning', 'evening', 'routine')`,
        [req.userId],
      );

      // f. Update character (last_check_date, daily_streak, and reset tasks)
      await client.query(
        'UPDATE character_profiles SET last_check_date = $1, daily_streak = $2, daily_tasks_completed = 0 WHERE user_id = $3',
        [today, newStreak, req.userId],
      );

      await client.query('COMMIT');

      const state = await getFullGameState(req.userId);
      return res.status(200).json({
        ...state,
        alreadyChecked: false,
        missedMorningQuests: missedMorningCount,
        hpDeducted,
        message: hpDeducted > 0 
          ? `New day reset. You failed ${missedMorningCount} morning objectives. Penalty: -${hpDeducted} HP.` 
          : 'New day reset. All objectives have been refreshed.',
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});

export default router;
