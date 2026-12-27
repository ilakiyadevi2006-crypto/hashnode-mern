import { Router } from 'express';
import { listTags, tagPosts } from '../controllers/tagController.js';

const router = Router();
router.get('/', listTags);
router.get('/:slug/posts', tagPosts);
export default router;
