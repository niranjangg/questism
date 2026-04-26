import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { clampEnergy } from '../utils/gamification.js';

const router = Router();
export const energyRouter = Router();

const STAT_FIELDS = ['physical', 'psyche', 'intellect', 'craft', 'spiritual', 'core'];
const ENERGY_FIELDS = ['hp', 'mood', 'concentration', 'motivation'];

// ═══════════════════════════════════════════════════════════════
// STATS — mounted at /api/stats
// ═══════════════════════════════════════════════════════════════

// --------------- GET /api/stats ---------------

router.get('/', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT physical, psyche, intellect, craft, spiritual, core FROM stats WHERE user_id = $1',
      [req.userId],
    );
    if (rows.length === 0) return res.status(404).json({ error: true, message: 'Stats not found.' });
    return res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// --------------- PATCH /api/stats ---------------

router.patch(
  '/',
  auth,
  [
    ...STAT_FIELDS.map((f) =>
      body(f).optional().isInt({ min: 0 }).withMessage(`${f} must be a non-negative integer.`),
    ),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const setClauses = [];
      const values = [];
      let idx = 1;

      for (const field of STAT_FIELDS) {
        if (req.body[field] !== undefined) {
          setClauses.push(`${field} = $${idx}`);
          values.push(parseInt(req.body[field], 10));
          idx++;
        }
      }

      if (setClauses.length === 0) {
        return res.status(400).json({ error: true, message: 'No valid stat fields provided.' });
      }

      values.push(req.userId);
      const sql = `UPDATE stats SET ${setClauses.join(', ')} WHERE user_id = $${idx} RETURNING physical, psyche, intellect, craft, spiritual, core`;
      const { rows } = await pool.query(sql, values);
      return res.json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// ═══════════════════════════════════════════════════════════════
// ENERGY — mounted at /api/energy
// ═══════════════════════════════════════════════════════════════

// --------------- GET /api/energy ---------------

energyRouter.get('/', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT hp, mood, concentration, motivation FROM energy WHERE user_id = $1',
      [req.userId],
    );
    if (rows.length === 0) return res.status(404).json({ error: true, message: 'Energy not found.' });
    return res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// --------------- PATCH /api/energy ---------------

energyRouter.patch(
  '/',
  auth,
  [
    ...ENERGY_FIELDS.map((f) =>
      body(f).optional().isInt({ min: 0, max: 100 }).withMessage(`${f} must be 0-100.`),
    ),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      // Fetch current energy
      const { rows: currentRows } = await pool.query('SELECT * FROM energy WHERE user_id = $1', [req.userId]);
      if (currentRows.length === 0) return res.status(404).json({ error: true, message: 'Energy not found.' });

      const energy = currentRows[0];
      for (const field of ENERGY_FIELDS) {
        if (req.body[field] !== undefined) {
          energy[field] = parseInt(req.body[field], 10);
        }
      }
      clampEnergy(energy);

      const { rows } = await pool.query(
        `UPDATE energy SET hp = $1, mood = $2, concentration = $3, motivation = $4
         WHERE user_id = $5
         RETURNING hp, mood, concentration, motivation`,
        [energy.hp, energy.mood, energy.concentration, energy.motivation, req.userId],
      );
      return res.json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
