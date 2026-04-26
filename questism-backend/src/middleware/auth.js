import { verifyToken } from '../utils/jwt.js';

/**
 * JWT authentication middleware.
 * Reads token from the "questism_token" cookie (first) or
 * the Authorization: Bearer header (fallback).
 */
export default function auth(req, res, next) {
  let token = req.cookies?.questism_token;

  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    return res.status(401).json({ error: true, message: 'Authentication required.' });
  }

  try {
    const decoded = verifyToken(token);
    req.userId = decoded.sub;
    next();
  } catch {
    return res.status(401).json({ error: true, message: 'Invalid or expired token.' });
  }
}
