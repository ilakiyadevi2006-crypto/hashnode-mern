import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Tag from '../models/Tag.js';

export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, writeConcern: { w: "majority", j: true } });
  await Promise.all([User.init(), Post.init(), Tag.init()]);
}

