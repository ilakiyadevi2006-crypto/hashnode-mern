import jwt from 'jsonwebtoken';

export function generateToken(user, secret) {
  return jwt.sign({}, secret, { subject: user.id, algorithm: 'HS256', expiresIn: '1h' });
}
