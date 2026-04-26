import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/pool.js';
import auth from '../middleware/auth.js';

const router = Router();

const ALLOWED_FIELDS = ['display_name', 'username', 'bio', 'avatar_url', 'arc', 'theme', 'onboarding_completed'];

// --------------- PATCH /api/me/character ---------------

router.patch(
  '/',
  auth,
  [
    body('display_name').optional().isString(),
    body('username')
      .optional()
      .matches(/^[a-zA-Z0-9_]{3,20}$/)
      .withMessage('Username must be 3-20 alphanumeric/underscore characters.'),
    body('email').optional().isEmail().withMessage('Valid email is required.'),
    body('bio').optional().isString(),
    body('avatar_url').optional().isString(),
    body('arc').optional().isString(),
    body('theme').optional().isString(),
    body('onboarding_completed').optional().isBoolean(),
  ],
  async (req, res, next) => {
    const client = await pool.connect();
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      await client.query('BEGIN');

      const { email, username } = req.body;

      // 1. Handle Email Update (users table)
      if (email) {
        const { rows: existingEmail } = await client.query(
          'SELECT id FROM users WHERE email = $1 AND id != $2',
          [email, req.userId]
        );
        if (existingEmail.length > 0) {
          await client.query('ROLLBACK');
          return res.status(409).json({ error: true, message: 'Email already in use.' });
        }
        await client.query('UPDATE users SET email = $1 WHERE id = $2', [email, req.userId]);
      }

      // 2. Handle Username Uniqueness
      if (username) {
        const { rows: existingUser } = await client.query(
          'SELECT user_id FROM character_profiles WHERE username = $1 AND user_id != $2',
          [username, req.userId]
        );
        if (existingUser.length > 0) {
          await client.query('ROLLBACK');
          return res.status(409).json({ error: true, message: 'Username already taken.' });
        }
      }

      // 3. Build SET clause dynamically for character_profiles
      const setClauses = [];
      const values = [];
      let idx = 1;

      for (const field of ALLOWED_FIELDS) {
        if (req.body[field] !== undefined) {
          setClauses.push(`${field} = $${idx}`);
          values.push(req.body[field]);
          idx++;
        }
      }

      if (setClauses.length > 0) {
        values.push(req.userId);
        const sql = `UPDATE character_profiles SET ${setClauses.join(', ')} WHERE user_id = $${idx} RETURNING *`;
        await client.query(sql, values);
      }

      await client.query('COMMIT');
      
      // Return updated state (handled by frontend re-fetch /me)
      return res.json({ message: 'Identity modified successfully.' });
    } catch (err) {
      await client.query('ROLLBACK');
      next(err);
    } finally {
      client.release();
    }
  },
);

export default router;
