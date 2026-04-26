import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';

const router = Router();


// --------------- POST /api/rewards ---------------

router.post(
  '/',
  auth,
  [
    body('title').notEmpty().withMessage('Title is required.'),
    body('description').optional().isString(),
    body('cost').isInt({ min: 1 }).withMessage('Cost must be a positive integer.'),
    body('icon').optional().isString(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { title, description, cost, icon } = req.body;

      const { rows } = await pool.query(
        `INSERT INTO rewards (user_id, title, description, cost, icon)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [req.userId, title, description || null, cost, icon || null],
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- DELETE /api/rewards/:id ---------------

router.delete(
  '/:id',
  auth,
  [param('id').isUUID().withMessage('Invalid reward ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { rows } = await pool.query('DELETE FROM rewards WHERE id = $1 AND user_id = $2 RETURNING id', [
        req.params.id,
        req.userId,
      ]);
      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Reward not found.' });
      return res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

// --------------- POST /api/rewards/:id/buy ---------------

router.post(
  '/:id/buy',
  auth,
  [param('id').isUUID().withMessage('Invalid reward ID.')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      // 1. Fetch reward (verify ownership)
      const { rows: rewardRows } = await pool.query(
        'SELECT * FROM rewards WHERE id = $1 AND user_id = $2',
        [req.params.id, req.userId],
      );
      if (rewardRows.length === 0) {
        return res.status(404).json({ error: true, message: 'Reward not found.' });
      }
      const reward = rewardRows[0];

      // 2. Fetch character
      const { rows: charRows } = await pool.query(
        'SELECT coins FROM character_profiles WHERE user_id = $1',
        [req.userId],
      );
      const character = charRows[0];

      // 3. Check funds
      if (character.coins < reward.cost) {
        return res.status(400).json({ error: true, message: 'Insufficient coins, Hunter.' });
      }

      // 4. Deduct coins
      character.coins -= reward.cost;

      // 5. Save
      await pool.query('UPDATE character_profiles SET coins = $1 WHERE user_id = $2', [
        character.coins,
        req.userId,
      ]);

      // 6. Return full state
      const { getFullGameState } = await import('./me.js');
      const state = await getFullGameState(req.userId);
      return res.json(state);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
