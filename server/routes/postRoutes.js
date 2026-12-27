import { Router, json } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { feed, mine, detail, create, edit, remove } from '../controllers/postController.js';

export default function postRoutes(secret) {
  const router = Router();
  const auth = authenticate(secret);
  const parse = json({ limit: '1mb', inflate: false });
  router.get('/', feed);
  router.get('/mine', auth, mine);
  router.get('/:slug', detail);
  router.post('/', auth, parse, create);
  router.put('/:id', auth, parse, edit);
  router.delete('/:id', auth, remove);
  return router;
}
