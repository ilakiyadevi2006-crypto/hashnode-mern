import Tag from '../models/Tag.js';
import Post from '../models/Post.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { publishedForTag } from './postController.js';

export async function listTags(req, res) {
  const tags = await Tag.aggregate([
    { $lookup: {
      from: Post.collection.name, localField: '_id', foreignField: 'tags',
      pipeline: [{ $match: { status: 'published' } }, { $count: 'total' }],
      as: 'counts',
    } },
    { $project: { name: 1, slug: 1, postCount: { $ifNull: [{ $first: '$counts.total' }, 0] } } },
    { $sort: { name: 1 } },
  ]);
  res.json({ tags });
}

export async function tagPosts(req, res) {
  const tag = await Tag.findOne({ slug: req.params.slug });
  if (!tag) throw new HttpError(404, 'Tag not found');
  res.json({ posts: await publishedForTag(tag) });
}
