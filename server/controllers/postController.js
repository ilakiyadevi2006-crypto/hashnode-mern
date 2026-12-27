import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Tag from '../models/Tag.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { requiredText, postInput } from '../utils/postInput.js';
import { insertUnique, resolveTags, slugify } from '../utils/slugs.js';

function populate(query) {
  return query.populate('author', 'name avatarUrl').populate('tags', 'name slug');
}

function list(filter) {
  const sort = filter.status ? { publishedAt: -1, createdAt: -1, _id: -1 } : { createdAt: -1, _id: -1 };
  return populate(Post.find(filter).sort(sort));
}

export function publishedForTag(tag) {
  return list({ status: 'published', tags: tag._id });
}

export async function feed(req, res) {
  const filter = { status: 'published' };
  const { search, tag } = req.query;
  if (search !== undefined) {
    const keyword = requiredText(search, 'search', 300);
    filter.title = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (tag !== undefined) {
    const found = await Tag.findOne({ slug: requiredText(tag, 'tag', 256).toLowerCase() });
    if (!found) return res.json({ posts: [] });
    filter.tags = found._id;
  }
  res.json({ posts: await list(filter) });
}

export async function detail(req, res) {
  const post = await populate(Post.findOne({ slug: req.params.slug, status: 'published' }));
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ post });
}

export async function mine(req, res) {
  res.set('Cache-Control', 'no-store').json({ posts: await list({ author: req.user._id }) });
}

export async function create(req, res) {
  const data = postInput(req.body, true);
  if (data.status === 'published') data.publishedAt = new Date();
  data.author = req.user._id;
  data.tags = await resolveTags(data.tags);
  const base = slugify(data.title) || 'post';
  const post = await insertUnique(Post, data, base === 'mine' ? 'mine-post' : base);
  res.status(201).json({ post: await populate(Post.findById(post._id)) });
}

async function ownedFilter(req) {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid post ID');
  const post = await Post.findById(id).select('author status');
  if (!post) throw new HttpError(404, 'Post not found');
  if (!post.author.equals(req.user._id)) throw new HttpError(403, 'Only the author can modify this post');
  return { _id: id, author: req.user._id, status: post.status };
}

export async function edit(req, res) {
  const filter = await ownedFilter(req);
  const data = postInput(req.body, false);
  if (data.status === 'published' && filter.status === 'draft') data.publishedAt = new Date();
  if (data.tags) data.tags = await resolveTags(data.tags);
  const post = await populate(Post.findOneAndUpdate(filter, { $set: data },
    { returnDocument: 'after', runValidators: true }));
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ post });
}

export async function remove(req, res) {
  const filter = await ownedFilter(req);
  const result = await Post.deleteOne(filter);
  if (!result.deletedCount) throw new HttpError(404, 'Post not found');
  res.status(204).end();
}
