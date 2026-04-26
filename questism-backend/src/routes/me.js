import { Router } from 'express';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';

const router = Router();

/**
 * Build the full game state object for a user.
 * Exported so toggle endpoints can reuse it.
 */
export async function getFullGameState(userId, client) {
  const db = client || pool;

  const now = new Date();
  const yearMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

  const [
    userRes,
    characterRes,
    statsRes,
    energyRes,
    questsRes,
    questTagsRes,
    projectsRes,
    projectTasksRes,
    todosRes,
    rewardsRes,
    activityRes,
  ] = await Promise.all([
    db.query('SELECT id, email, created_at FROM users WHERE id = $1', [userId]),
    db.query('SELECT * FROM character_profiles WHERE user_id = $1', [userId]),
    db.query('SELECT physical, psyche, intellect, craft, spiritual, core FROM stats WHERE user_id = $1', [userId]),
    db.query('SELECT hp, mood, concentration, motivation FROM energy WHERE user_id = $1', [userId]),
    db.query('SELECT * FROM quests WHERE user_id = $1 ORDER BY created_at ASC', [userId]),
    db.query(
      `SELECT qt.* FROM quest_tags qt
       JOIN quests q ON qt.quest_id = q.id
       WHERE q.user_id = $1`,
      [userId],
    ),
    db.query('SELECT * FROM project_quests WHERE user_id = $1 ORDER BY created_at ASC', [userId]),
    db.query(
      `SELECT pt.* FROM project_tasks pt
       JOIN project_quests pq ON pt.project_id = pq.id
       WHERE pq.user_id = $1
       ORDER BY pt.created_at ASC`,
      [userId],
    ),
    db.query('SELECT * FROM todos WHERE user_id = $1 ORDER BY deadline ASC NULLS LAST, created_at ASC', [userId]),
    db.query('SELECT * FROM rewards WHERE user_id = $1 ORDER BY created_at ASC', [userId]),
    db.query(
      'SELECT day, xp FROM activity_log WHERE user_id = $1 AND year_month = $2 ORDER BY day ASC',
      [userId, yearMonth],
    ),
  ]);

  // Build quest tag map
  const tagMap = {};
  for (const tag of questTagsRes.rows) {
    if (!tagMap[tag.quest_id]) tagMap[tag.quest_id] = [];
    tagMap[tag.quest_id].push({ id: tag.id, label: tag.label, stat: tag.stat });
  }

  // Build project task map
  const taskMap = {};
  for (const task of projectTasksRes.rows) {
    if (!taskMap[task.project_id]) taskMap[task.project_id] = [];
    taskMap[task.project_id].push(task);
  }

  const quests = questsRes.rows.map((q) => ({ ...q, tags: tagMap[q.id] || [] }));
  const projects = projectsRes.rows.map((p) => ({ ...p, tasks: taskMap[p.id] || [] }));

  // Remove user_id from sub-objects for cleanliness
  const character = characterRes.rows[0] || {};

  // Build activity log padding for the full month
  const dayMap = {};
  for (const row of activityRes.rows) {
    dayMap[row.day] = row.xp;
  }

  const daysInMonth = new Date(now.getUTCFullYear(), now.getUTCMonth() + 1, 0).getDate();
  const activityLog = [];
  for (let d = 1; d <= daysInMonth; d++) {
    activityLog.push({ day: d, xp: dayMap[d] || 0 });
  }

  return {
    user: userRes.rows[0],
    character,
    stats: statsRes.rows[0] || {},
    energy: energyRes.rows[0] || {},
    quests,
    projects,
    todos: todosRes.rows,
    rewards: rewardsRes.rows,
    activityLog,
  };
}

// --------------- GET /api/me ---------------

// --------------- GET /api/me ---------------

router.get('/', auth, async (req, res, next) => {
  try {
    const state = await getFullGameState(req.userId);
    return res.json(state);
  } catch (err) {
    next(err);
  }
});

// --------------- POST /api/me/reset ---------------
router.post('/reset', auth, async (req, res, next) => {
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const userId = req.userId;

      // Reset stats to zero baseline
      await client.query('UPDATE stats SET physical=0, psyche=0, intellect=0, craft=0, spiritual=0, core=0 WHERE user_id = $1', [userId]);
      
      // Reset energy (HP back to full, others to 0 as they are earned resources)
      await client.query('UPDATE energy SET hp=100, mood=0, concentration=0, motivation=0 WHERE user_id = $1', [userId]);

      // Reset character profile
      await client.query('UPDATE character_profiles SET level=1, current_xp=0, coins=0, last_check_date=NULL WHERE user_id = $1', [userId]);

      // Delete specific data
      await client.query('DELETE FROM quests WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM project_quests WHERE user_id = $1', [userId]); // Cascades to project_tasks
      await client.query('DELETE FROM todos WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM rewards WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM activity_log WHERE user_id = $1', [userId]);
      

      await client.query('COMMIT');
      return res.status(200).json({ message: 'System wiped. Welcome back, Hunter.' });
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

// --------------- POST /api/me/respawn ---------------
router.post('/respawn', auth, async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const userId = req.userId;

    // 1. Fetch character to deduct XP and coins
    const { rows: charRows } = await client.query(
      'SELECT * FROM character_profiles WHERE user_id = $1 FOR UPDATE',
      [userId]
    );
    const character = charRows[0];

    // 2. Penalty logic
    character.coins = 0;
    // Use deductXP logic but we need the utility function
    // For simplicity here, we'll manually apply a basic version or import it
    // Actually, I'll just do it manually to avoid complex imports in this snippet
    character.current_xp -= 100;
    
    // Level down loop
    while (character.current_xp < 0 && character.level > 1) {
      character.level -= 1;
      const prevXpToNext = Math.ceil(character.xp_to_next_level / 1.2);
      character.xp_to_next_level = prevXpToNext;
      character.current_xp = prevXpToNext + character.current_xp;
    }
    if (character.current_xp < 0) character.current_xp = 0;

    // 3. Update character
    await client.query(
      `UPDATE character_profiles 
       SET current_xp = $1, level = $2, xp_to_next_level = $3, coins = $4 
       WHERE user_id = $5`,
      [character.current_xp, character.level, character.xp_to_next_level, character.coins, userId]
    );

    // 4. Reset HP to 100
    await client.query(
      'UPDATE energy SET hp = 100 WHERE user_id = $1',
      [userId]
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

export default router;
