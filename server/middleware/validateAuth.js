import validator from 'validator';
import { HttpError } from './errorMiddleware.js';

export const validateAuth = (registering) => (req, res, next) => {
  const { email, password, name } = req.body ?? {};
  if (typeof email !== 'string' || !validator.isEmail(email.trim())) {
    throw new HttpError(400, 'Enter a valid email');
  }
  if (typeof password !== 'string' || !password.trim() || [...password].length < 8 ||
      Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must contain at least 8 characters and at most 72 bytes');
  }
  if (registering && (typeof name !== 'string' || !name.trim())) {
    throw new HttpError(400, 'Name is required');
  }
  req.credentials = { email: email.trim().toLowerCase(), password };
  if (registering) req.credentials.name = name.trim();
  next();
};
