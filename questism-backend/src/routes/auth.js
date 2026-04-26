import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import pool from '../db/pool.js';
import { signToken } from '../utils/jwt.js';

const router = Router();

// --------------- helpers ---------------

function setCookie(res, token) {
  res.cookie('questism_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: parseInt(process.env.JWT_COOKIE_MAX_AGE_MS, 10) || 604800000,
  });
}

// --------------- POST /api/auth/register ---------------

router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    body('display_name').optional().isString(),
    body('username')
      .optional()
      .matches(/^[a-zA-Z0-9_]{3,20}$/)
      .withMessage('Username must be 3-20 alphanumeric/underscore characters.'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { email, password, display_name, username } = req.body;

      // Check MAX_USERS
      const maxUsers = parseInt(process.env.MAX_USERS, 10) || 100;
      const { rows: countRows } = await pool.query('SELECT COUNT(*)::int AS total FROM users');
      if (countRows[0].total >= maxUsers) {
        return res.status(403).json({
          error: true,
          message: 'The System is at capacity. No new hunters may awaken.',
        });
      }

      // Check email uniqueness
      const { rows: existingEmail } = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existingEmail.length > 0) {
        return res.status(409).json({ error: true, message: 'Email already registered.' });
      }

      // Check username uniqueness (if provided)
      if (username) {
        const { rows: existingUsername } = await pool.query(
          'SELECT user_id FROM character_profiles WHERE username = $1',
          [username],
        );
        if (existingUsername.length > 0) {
          return res.status(409).json({ error: true, message: 'Username already taken.' });
        }
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);

      // Transaction: create user + default rows
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const { rows: userRows } = await client.query(
          'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
          [email, passwordHash],
        );
        const user = userRows[0];

        await client.query(
          'INSERT INTO character_profiles (user_id, display_name, username) VALUES ($1, $2, $3)',
          [user.id, display_name || null, username || null],
        );

        await client.query('INSERT INTO stats (user_id) VALUES ($1)', [user.id]);
        await client.query('INSERT INTO energy (user_id) VALUES ($1)', [user.id]);

        await client.query('COMMIT');

        const token = signToken(user.id);
        setCookie(res, token);

        return res.status(201).json({
          userId: user.id,
          email: user.email,
          username: username || null,
          displayName: display_name || null,
          token,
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
  },
);

// --------------- POST /api/auth/login ---------------

router.post(
  '/login',
  [
    body('identifier').notEmpty().withMessage('Username or email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: errors.array()[0].msg });
      }

      const { identifier, password } = req.body;

      const { rows } = await pool.query(`
        SELECT u.id, u.email, u.password_hash 
        FROM users u
        LEFT JOIN character_profiles cp ON cp.user_id = u.id
        WHERE LOWER(u.email) = LOWER($1) OR LOWER(cp.username) = LOWER($1)
      `, [identifier]);

      if (rows.length === 0) {
        return res.status(401).json({ error: true, message: 'Invalid credentials.' });
      }

      const user = rows[0];
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: true, message: 'Invalid credentials.' });
      }

      // Increment login_count
      await pool.query(
        'UPDATE character_profiles SET login_count = login_count + 1 WHERE user_id = $1',
        [user.id],
      );

      // Fetch display_name and username
      const { rows: charRows } = await pool.query(
        'SELECT display_name, username FROM character_profiles WHERE user_id = $1',
        [user.id],
      );

      const token = signToken(user.id);
      setCookie(res, token);

      return res.status(200).json({
        userId: user.id,
        email: user.email,
        username: charRows[0]?.username || null,
        displayName: charRows[0]?.display_name || null,
        token,
      });
    } catch (err) {
      next(err);
    }
  },
);

// --------------- POST /api/auth/logout ---------------

router.post('/logout', (_req, res) => {
  res.clearCookie('questism_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  return res.status(200).json({ message: 'Logged out.' });
});

export default router;
