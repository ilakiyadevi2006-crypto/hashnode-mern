import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { requiredText } from '../utils/postInput.js';

const publicFields = 'name bio avatarUrl';

export async function profile(req, res) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid user ID');
  const user = await User.findById(id).select(publicFields);
  if (!user) throw new HttpError(404, 'Author not found');
  const posts = await Post.find({ author: id, status: 'published' })
    .sort({ publishedAt: -1, createdAt: -1, _id: -1 })
    .populate('tags', 'name slug').populate('author', 'name avatarUrl');
  res.json({ user, posts });
}

export async function updateProfile(req, res) {
  const fields = Object.keys(req.body ?? {});
  if (!fields.length || fields.some(key => !['name','bio','avatarUrl'].includes(key) ||
      typeof req.body[key] !== 'string')) throw new HttpError(400, 'Invalid profile fields');
  const changes = { ...req.body };
  if ('name' in changes) changes.name = requiredText(changes.name, 'name');
  if (changes.bio?.length > 200) throw new HttpError(400, 'Bio cannot exceed 200 characters');
  if (changes.avatarUrl) {
    const url = changes.avatarUrl.trim();
    if (!URL.canParse(url) || !['http:', 'https:'].includes(new URL(url).protocol)) {
      throw new HttpError(400, 'Enter an HTTP or HTTPS avatar URL');
    }
    changes.avatarUrl = url;
  }
  const user = await User.findByIdAndUpdate(req.user._id, { $set: changes },
    { runValidators: true, returnDocument: 'after' }).select(publicFields);
  res.set('Cache-Control','no-store').json({ user });
}
