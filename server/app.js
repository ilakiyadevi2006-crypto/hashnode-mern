import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import tagRoutes from './routes/tagRoutes.js';
import { errorHandler, HttpError } from './middleware/errorMiddleware.js';

export function createApp(secret, origin = 'http://localhost:5173') {
  if (!secret || Buffer.byteLength(secret.trim()) < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes');
  }
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY_HOPS === '1') app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.set({'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
      'Cache-Control':'no-store', 'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});
    next();
  });
  app.use(cors({ origin: [origin], methods: ['GET','POST','PUT','DELETE'] }));
  app.get('/health', (req,res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ok});
  });
  app.use('/api/posts', postRoutes(secret));
  app.use('/api/tags', tagRoutes);
  app.use(express.json({ limit: '16kb', inflate: false }));
  app.use('/api/users', userRoutes(secret));
  app.use('/api/auth', authRoutes(secret));
  app.use(() => { throw new HttpError(404, 'Route not found'); });
  app.use(errorHandler);
  return app;
}

