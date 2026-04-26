import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { getFullGameState } from './me.js';
import {
  awardXP,
  deductXP,
  awardStat,
  deductStat,
  applyMorningBonus,
  removeMorningBonus,
  applyTaskBonus,
  removeTaskBonus,
  clampEnergy,
} from '../utils/gamification.js';

const router = Router();


// --------------- POST /api/quests ---------------

router.post(
  '/',
  auth,
  [
    body('title').notEmpty().withMessage('Title is required.'),
    body('section')
      .isIn(['morning', 'evening', 'routine', 'pending'])
      .withMessage('Section must be morning, evening, routine, or pending.'),
    body('priority').optional().isIn(['urgent', 'main', 'side']),
    body('xpReward').optional().isInt({ min: 0 }),
    body('statReward').optional().isInt({ min: 0 }),
    body('coinReward').optional().isInt({ min: 0 }),
    body('tags').optional().isArray(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { title, section, priority, xpReward, statReward, coinReward, tags } = req.body;

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const { rows } = await client.query(
          `INSERT INTO quests (user_id, title, section, priority, xp_reward, stat_reward, coin_reward)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [req.userId, title, section, priority || null, xpReward ?? 10, statReward ?? 1, coinReward ?? 5],
        );
        const quest = rows[0];

        const createdTags = [];
        if (tags && tags.length > 0) {
          for (const tag of tags) {
            const { rows: tagRows } = await client.query(
              'INSERT INTO quest_tags (quest_id, label, stat) VALUES ($1, $2, $3) RETURNING *',
              [quest.id, tag.label, tag.stat],
            );
            createdTags.push(tagRows[0]);
          }
        }

        await client.query('COMMIT');
        return res.status(201).json({ ...quest, tags: createdTags });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } catch (err) {
      next(err);
    }
  },
);

// --------------- DELETE /api/quests/:id ---------------

router.delete(
  '/:id',
  auth,
  [param('id').isUUID().withMessage('Invalid quest ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { rows } = await pool.query('DELETE FROM quests WHERE id = $1 AND user_id = $2 RETURNING id', [
        req.params.id,
        req.userId,
      ]);
      if (rows.length === 0) {
        return res.status(404).json({ error: true, message: 'Quest not found.' });
      }
      return res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

// --------------- PATCH /api/quests/:id ---------------

router.patch(
  '/:id',
  auth,
  [
    param('id').isUUID().withMessage('Invalid quest ID.'),
    body('title').optional().isString(),
    body('section').optional().isIn(['morning', 'evening', 'routine', 'pending']),
    body('priority').optional().isIn(['urgent', 'main', 'side']),
    body('coinReward').optional().isInt({ min: 0 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const fieldMap = {
        title: 'title',
        section: 'section',
        priority: 'priority',
        coinReward: 'coin_reward',
      };

      const setClauses = [];
      const values = [];
      let idx = 1;

      for (const [bodyKey, dbCol] of Object.entries(fieldMap)) {
        if (req.body[bodyKey] !== undefined) {
          setClauses.push(`${dbCol} = $${idx}`);
          values.push(req.body[bodyKey]);
          idx++;
        }
      }

      if (setClauses.length === 0) {
        return res.status(400).json({ error: true, message: 'No valid fields to update.' });
      }

      values.push(req.params.id, req.userId);
      const sql = `UPDATE quests SET ${setClauses.join(', ')} WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING *`;
      const { rows } = await pool.query(sql, values);

      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Quest not found.' });

      const state = await getFullGameState(req.userId);
      return res.json(state);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- PATCH /api/quests/:id/toggle ---------------

router.patch(
  '/:id/toggle',
  auth,
  [param('id').isUUID().withMessage('Invalid quest ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // 1. Fetch quest
        const { rows: questRows } = await client.query(
          'SELECT * FROM quests WHERE id = $1 AND user_id = $2 FOR UPDATE',
          [req.params.id, req.userId],
        );
        if (questRows.length === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ error: true, message: 'Quest not found.' });
        }
        const quest = questRows[0];

        // Fetch tags
        const { rows: tags } = await client.query('SELECT * FROM quest_tags WHERE quest_id = $1', [quest.id]);

        // 2. Fetch character, stats, energy
        const { rows: charRows } = await client.query(
          'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
          [req.userId],
        );
        const character = charRows[0];

        const { rows: statsRows } = await client.query('SELECT * FROM stats WHERE user_id = $1 FOR UPDATE', [
          req.userId,
        ]);
        const stats = statsRows[0];

        const { rows: energyRows } = await client.query('SELECT * FROM energy WHERE user_id = $1 FOR UPDATE', [
          req.userId,
        ]);
        const energy = energyRows[0];

        // 3. Toggle
        const wasCompleted = quest.completed;
        quest.completed = !wasCompleted;

        const now = new Date();
        const yearMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
        const day = now.getUTCDate();

        if (!wasCompleted) {
          // Marking COMPLETE
          awardXP(character, quest.xp_reward);
          for (const tag of tags) {
            awardStat(stats, tag.stat, quest.stat_reward);
          }
          character.coins += (quest.coin_reward || 0);
          if (quest.section === 'morning') applyMorningBonus(energy);
          applyTaskBonus(energy);

          // Activity log
          await client.query(
            `INSERT INTO activity_log (user_id, year_month, day, xp)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, year_month, day)
             DO UPDATE SET xp = activity_log.xp + $4`,
            [req.userId, yearMonth, day, quest.xp_reward],
          );
        } else {
          // Marking INCOMPLETE
          deductXP(character, quest.xp_reward);
          for (const tag of tags) {
            deductStat(stats, tag.stat, quest.stat_reward);
          }
          character.coins = Math.max(0, character.coins - (quest.coin_reward || 0));
          if (quest.section === 'morning') removeMorningBonus(energy);
          removeTaskBonus(energy);

          // Activity log
          await client.query(
            `UPDATE activity_log SET xp = GREATEST(0, xp - $3)
             WHERE user_id = $1 AND year_month = $2 AND day = $4`,
            [req.userId, yearMonth, quest.xp_reward, day],
          );
        }

        // 6. Clamp energy
        clampEnergy(energy);

        // 7. Save everything
        await client.query('UPDATE quests SET completed = $1 WHERE id = $2', [quest.completed, quest.id]);

        await client.query(
          `UPDATE character_profiles
           SET level = $1, rank = $2, current_xp = $3, xp_to_next_level = $4, coins = $5
           WHERE user_id = $6`,
          [character.level, character.rank, character.current_xp, character.xp_to_next_level, character.coins, req.userId],
        );

        await client.query(
          `UPDATE stats SET physical = $1, psyche = $2, intellect = $3, craft = $4, spiritual = $5, core = $6
           WHERE user_id = $7`,
          [stats.physical, stats.psyche, stats.intellect, stats.craft, stats.spiritual, stats.core, req.userId],
        );

        await client.query(
          `UPDATE energy SET hp = $1, mood = $2, concentration = $3, motivation = $4
           WHERE user_id = $5`,
          [energy.hp, energy.mood, energy.concentration, energy.motivation, req.userId],
        );

        await client.query('COMMIT');

        // 8. Return full state
        const state = await getFullGameState(req.userId);
        return res.json(state);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } catch (err) {
      next(err);
    }
  },
);

export default router;
