import { randomBytes } from 'node:crypto';
import Tag from '../models/Tag.js';

export function slugify(text) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

// Let the unique indexes arbitrate concurrent writes.
export async function insertUnique(Model, values, base) {
  let slug = base;
  for (let attempt = 0; ; attempt++) {
    try {
      return await Model.create({ ...values, slug });
    } catch (err) {
      if (err.code !== 11000 || attempt >= 4) throw err;
      if (Model === Tag) {
        const existing = await Tag.findOne({ name: values.name });
        if (existing) return existing;
      }
      slug = base + '-' + randomBytes(6).toString('hex');
    }
  }
}

export async function resolveTags(names) {
  return Promise.all(names.map(async name => {
    const tag = await Tag.findOne({ name }) || await insertUnique(Tag, { name }, slugify(name) || 'tag');
    return tag._id;
  }));
}
