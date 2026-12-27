import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, currentUser } from '../controllers/authController.js';
import { validateAuth } from '../middleware/validateAuth.js';
import { authenticate } from '../middleware/authMiddleware.js';

export default function authRoutes(secret) {
  const router = Router();
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: { message: 'Too many attempts. Try again later.' },
  });
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  router.post('/register', limit, validateAuth(true), register);
  router.post('/login', limit, validateAuth(false), login(secret));
  router.get('/me', authenticate(secret), currentUser);
  return router;
}
