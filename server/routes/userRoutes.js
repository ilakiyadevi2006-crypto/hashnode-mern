import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { profile, updateProfile } from '../controllers/userController.js';

export default function userRoutes(secret) {
  const router = Router();
  router.get('/:id', profile);
  router.put('/me', authenticate(secret), updateProfile);
  return router;
}
