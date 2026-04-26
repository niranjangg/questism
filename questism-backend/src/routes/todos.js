import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { getFullGameState } from './me.js';
import { awardXP, deductXP } from '../utils/gamification.js';

const router = Router();


// --------------- POST /api/todos ---------------

router.post(
  '/',
  auth,
  [
    body('title').notEmpty().withMessage('Title is required.'),
    body('description').optional().isString(),
    body('xpReward').optional().isInt({ min: 0 }),
    body('coinReward').optional().isInt({ min: 0 }),
    body('deadline').optional().isISO8601(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { title, description, xpReward, coinReward, deadline } = req.body;

      const { rows } = await pool.query(
        `INSERT INTO todos (user_id, title, description, xp_reward, coin_reward, deadline)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [req.userId, title, description || null, xpReward ?? 20, coinReward ?? 10, deadline || null],
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- PATCH /api/todos/:id ---------------

router.patch(
  '/:id',
  auth,
  [
    param('id').isUUID().withMessage('Invalid todo ID.'),
    body('title').optional().isString(),
    body('description').optional().isString(),
    body('deadline').optional({ values: 'null' }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const fieldMap = {
        title: 'title',
        description: 'description',
        deadline: 'deadline',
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
      const sql = `UPDATE todos SET ${setClauses.join(', ')} WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING *`;
      const { rows } = await pool.query(sql, values);

      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Todo not found.' });

      const state = await getFullGameState(req.userId);
      return res.json(state);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- DELETE /api/todos/:id ---------------

router.delete(
  '/:id',
  auth,
  [param('id').isUUID().withMessage('Invalid todo ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { rows } = await pool.query('DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id', [
        req.params.id,
        req.userId,
      ]);
      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Todo not found.' });
      return res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

// --------------- PATCH /api/todos/:id/toggle ---------------

router.patch(
  '/:id/toggle',
  auth,
  [param('id').isUUID().withMessage('Invalid todo ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // 1. Fetch todo
        const { rows: todoRows } = await client.query(
          'SELECT * FROM todos WHERE id = $1 AND user_id = $2 FOR UPDATE',
          [req.params.id, req.userId],
        );
        if (todoRows.length === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ error: true, message: 'Todo not found.' });
        }
        const todo = todoRows[0];

        // 2. Fetch character and energy
        const { rows: charRows } = await client.query(
          'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
          [req.userId],
        );
        const character = charRows[0];

        const { rows: energyRows } = await client.query(
          'SELECT * FROM energy WHERE user_id = $1 FOR UPDATE',
          [req.userId],
        );
        const energy = energyRows[0];

        // 3. Toggle
        const wasCompleted = todo.completed;
        todo.completed = !wasCompleted;

        const now = new Date();
        const yearMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
        const day = now.getUTCDate();

        if (!wasCompleted) {
          // Marking COMPLETE
          awardXP(character, todo.xp_reward);
          character.coins += todo.coin_reward;
          applyTaskBonus(energy);

          await client.query(
            `INSERT INTO activity_log (user_id, year_month, day, xp)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, year_month, day)
             DO UPDATE SET xp = activity_log.xp + $4`,
            [req.userId, yearMonth, day, todo.xp_reward],
          );
        } else {
          // Marking INCOMPLETE
          deductXP(character, todo.xp_reward);
          character.coins = Math.max(0, character.coins - todo.coin_reward);
          removeTaskBonus(energy);

          await client.query(
            `UPDATE activity_log SET xp = GREATEST(0, xp - $3)
             WHERE user_id = $1 AND year_month = $2 AND day = $4`,
            [req.userId, yearMonth, todo.xp_reward, day],
          );
        }

        // Clamp energy
        clampEnergy(energy);

        // Save
        await client.query('UPDATE todos SET completed = $1 WHERE id = $2', [todo.completed, todo.id]);

        await client.query(
          `UPDATE character_profiles
           SET level = $1, rank = $2, current_xp = $3, xp_to_next_level = $4, coins = $5
           WHERE user_id = $6`,
          [character.level, character.rank, character.current_xp, character.xp_to_next_level, character.coins, req.userId],
        );

        await client.query(
          `UPDATE energy SET hp = $1, mood = $2, concentration = $3, motivation = $4
           WHERE user_id = $5`,
          [energy.hp, energy.mood, energy.concentration, energy.motivation, req.userId],
        );

        await client.query('COMMIT');

        // Return full state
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
