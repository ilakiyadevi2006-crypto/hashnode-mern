import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { HttpError } from '../middleware/errorMiddleware.js';

// Perform bcrypt comparison even when an account is missing.
const fallbackHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);

export async function register(req, res) {
  const user = await User.create(req.credentials);
  res.status(201).json({ user });
}

export const login = secret => async (req, res) => {
  const { email, password } = req.credentials;
  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.password ?? fallbackHash);
  if (!user || !matches) throw new HttpError(401, 'Invalid email or password');
  res.json({ user, token: generateToken(user, secret) });
};

export function currentUser(req, res) {
  res.json({ user: req.user });
}
