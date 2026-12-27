import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { HttpError } from './errorMiddleware.js';

export const authenticate = secret => async (req, res, next) => {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('authorization'))?.[1];
  const unauthorized = new HttpError(401, 'Invalid or expired token');
  if (!token) throw unauthorized;
  let claims;
  try {
    claims = jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch {
    throw unauthorized;
  }
  if (!claims.exp || !mongoose.isObjectIdOrHexString(claims.sub)) throw unauthorized;
  req.user = await User.findById(claims.sub).select('-password');
  if (!req.user) throw unauthorized;
  next();
};
