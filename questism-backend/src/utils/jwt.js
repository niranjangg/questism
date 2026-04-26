import jwt from 'jsonwebtoken';

/**
 * Sign a JWT for the given userId.
 * @param {string} userId
 * @returns {string} signed token
 */
export function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verify a JWT and return the decoded payload.
 * Throws if the token is invalid or expired.
 * @param {string} token
 * @returns {object} decoded payload
 */
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
