import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';
import { getFullGameState } from './me.js';
import { awardXP, awardStat, deductXP, deductStat } from '../utils/gamification.js';

const router = Router();

// --------------- helpers ---------------

async function recalcProgress(client, projectId) {
  const { rows } = await client.query(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE completed = true)::int AS done
     FROM project_tasks WHERE project_id = $1`,
    [projectId],
  );
  const { total, done } = rows[0];
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);
  await client.query('UPDATE project_quests SET progress = $1 WHERE id = $2', [progress, projectId]);
  return progress;
}


// --------------- POST /api/projects ---------------

router.post(
  '/',
  auth,
  [
    body('title').notEmpty().withMessage('Title is required.'),
    body('subStat').optional().isString(),
    body('category').optional().isString(),
    body('coverImage').optional().isString(),
    body('statArea').optional().isIn(['physical', 'psyche', 'intellect', 'craft', 'spiritual', 'core']),
    body('icon').optional().isString(),
    body('description').optional().isString(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { title, subStat, category, coverImage, statArea, icon, description } = req.body;

      const { rows } = await pool.query(
        `INSERT INTO project_quests (user_id, title, sub_stat, category, cover_image, stat_area, icon, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [req.userId, title, subStat || null, category || null, coverImage || null, statArea || null, icon || null, description || null],
      );
      return res.status(201).json({ ...rows[0], tasks: [] });
    } catch (err) {
      next(err);
    }
  },
);

// --------------- PATCH /api/projects/:id ---------------

router.patch(
  '/:id',
  auth,
  [
    param('id').isUUID(),
    body('title').optional().isString(),
    body('subStat').optional().isString(),
    body('category').optional().isString(),
    body('coverImage').optional().isString(),
    body('statArea').optional().isIn(['physical', 'psyche', 'intellect', 'craft', 'spiritual', 'core']),
    body('icon').optional().isString(),
    body('description').optional().isString(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const fieldMap = {
        title: 'title',
        subStat: 'sub_stat',
        category: 'category',
        coverImage: 'cover_image',
        statArea: 'stat_area',
        icon: 'icon',
        description: 'description',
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
      const sql = `UPDATE project_quests SET ${setClauses.join(', ')} WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING *`;
      const { rows } = await pool.query(sql, values);

      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Project not found.' });
      return res.json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- DELETE /api/projects/:id ---------------

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM project_quests WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId],
    );
    if (rows.length === 0) return res.status(404).json({ error: true, message: 'Project not found.' });
    return res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// --------------- GET /api/projects/:id/tasks ---------------

router.get('/:id/tasks', auth, async (req, res, next) => {
  try {
    // Verify project ownership
    const { rows: projRows } = await pool.query(
      'SELECT id FROM project_quests WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId],
    );
    if (projRows.length === 0) return res.status(404).json({ error: true, message: 'Project not found.' });

    const { rows } = await pool.query(
      'SELECT * FROM project_tasks WHERE project_id = $1 ORDER BY created_at ASC',
      [req.params.id],
    );
    return res.json(rows);
  } catch (err) {
    next(err);
  }
});

// --------------- POST /api/projects/:id/tasks ---------------

router.post(
  '/:id/tasks',
  auth,
  [
    param('id').isUUID(),
    body('title').notEmpty().withMessage('Title is required.'),
    body('xpReward').optional().isInt({ min: 0 }),
    body('statReward').optional().isInt({ min: 0 }),
    body('coinReward').optional().isInt({ min: 0 }),
    body('deadline').optional().isISO8601(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Verify project ownership
        const { rows: projRows } = await client.query(
          'SELECT id FROM project_quests WHERE id = $1 AND user_id = $2',
          [req.params.id, req.userId],
        );
        if (projRows.length === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ error: true, message: 'Project not found.' });
        }

        const { title, xpReward, statReward, coinReward, deadline } = req.body;
        const { rows } = await client.query(
          `INSERT INTO project_tasks (project_id, title, xp_reward, stat_reward, coin_reward, deadline)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
          [req.params.id, title, xpReward ?? 20, statReward ?? 10, coinReward ?? 10, deadline || null],
        );

        await recalcProgress(client, req.params.id);
        await client.query('COMMIT');

        return res.status(201).json(rows[0]);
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

// --------------- PATCH /api/projects/:id/tasks/:taskId ---------------

router.patch(
  '/:id/tasks/:taskId',
  auth,
  [
    param('id').isUUID(),
    param('taskId').isUUID(),
    body('title').optional().isString(),
    body('deadline').optional().isISO8601(),
    body('xpReward').optional().isInt({ min: 0 }),
    body('statReward').optional().isInt({ min: 0 }),
    body('coinReward').optional().isInt({ min: 0 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      // Verify ownership
      const { rows: projRows } = await pool.query(
        'SELECT id FROM project_quests WHERE id = $1 AND user_id = $2',
        [req.params.id, req.userId],
      );
      if (projRows.length === 0) return res.status(404).json({ error: true, message: 'Project not found.' });

      const fieldMap = {
        title: 'title',
        deadline: 'deadline',
        xpReward: 'xp_reward',
        statReward: 'stat_reward',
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

      values.push(req.params.taskId, req.params.id);
      const sql = `UPDATE project_tasks SET ${setClauses.join(', ')} WHERE id = $${idx} AND project_id = $${idx + 1} RETURNING *`;
      const { rows } = await pool.query(sql, values);

      if (rows.length === 0) return res.status(404).json({ error: true, message: 'Task not found.' });
      return res.json(rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// --------------- DELETE /api/projects/:id/tasks/:taskId ---------------

router.delete('/:id/tasks/:taskId', auth, async (req, res, next) => {
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Verify ownership
      const { rows: projRows } = await client.query(
        'SELECT id FROM project_quests WHERE id = $1 AND user_id = $2',
        [req.params.id, req.userId],
      );
      if (projRows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: true, message: 'Project not found.' });
      }

      const { rows } = await client.query(
        'DELETE FROM project_tasks WHERE id = $1 AND project_id = $2 RETURNING id',
        [req.params.taskId, req.params.id],
      );
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: true, message: 'Task not found.' });
      }

      await recalcProgress(client, req.params.id);
      await client.query('COMMIT');

      return res.status(204).end();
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

// --------------- PATCH /api/projects/:id/tasks/:taskId/toggle ---------------

router.patch('/:id/tasks/:taskId/toggle', auth, async (req, res, next) => {
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Fetch task and project (verify ownership)
      const { rows: projRows } = await client.query(
        'SELECT * FROM project_quests WHERE id = $1 AND user_id = $2 FOR UPDATE',
        [req.params.id, req.userId],
      );
      if (projRows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: true, message: 'Project not found.' });
      }
      const project = projRows[0];

      const { rows: taskRows } = await client.query(
        'SELECT * FROM project_tasks WHERE id = $1 AND project_id = $2 FOR UPDATE',
        [req.params.taskId, req.params.id],
      );
      if (taskRows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: true, message: 'Task not found.' });
      }
      const task = taskRows[0];

      // 2. Fetch character and stats
      const { rows: charRows } = await client.query(
        'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
        [req.userId],
      );
      const character = charRows[0];

      const { rows: statsRows } = await client.query('SELECT * FROM stats WHERE user_id = $1 FOR UPDATE', [
        req.userId,
      ]);
      const stats = statsRows[0];

      // 3. Toggle
      const wasCompleted = task.completed;
      task.completed = !wasCompleted;

      const now = new Date();
      const yearMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
      const day = now.getUTCDate();

      // 4. Award/Deduct ONLY on complete
      if (!wasCompleted) {
        awardXP(character, task.xp_reward);
        awardStat(stats, project.stat_area || 'core', task.stat_reward);
        character.coins += (task.coin_reward || 0);

        await client.query(
          `INSERT INTO activity_log (user_id, year_month, day, xp)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, year_month, day)
           DO UPDATE SET xp = activity_log.xp + $4`,
          [req.userId, yearMonth, day, task.xp_reward],
        );
      } else {
        // Marking INCOMPLETE
        deductXP(character, task.xp_reward);
        deductStat(stats, project.stat_area || 'core', task.stat_reward);
        character.coins = Math.max(0, character.coins - (task.coin_reward || 0));

        await client.query(
          `UPDATE activity_log SET xp = GREATEST(0, xp - $3)
           WHERE user_id = $1 AND year_month = $2 AND day = $4`,
          [req.userId, yearMonth, task.xp_reward, day],
        );
      }

      // 5. Recalculate progress
      await client.query('UPDATE project_tasks SET completed = $1 WHERE id = $2', [task.completed, task.id]);
      await recalcProgress(client, project.id);

      // 6. Save character and stats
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

      await client.query('COMMIT');

      // 7. Return full game state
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
});

export default router;
