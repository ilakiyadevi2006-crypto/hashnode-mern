import { HttpError } from '../middleware/errorMiddleware.js';

export function requiredText(value, field, max = Infinity) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw new HttpError(400, 'Invalid ' + field);
  }
  return value.trim();
}

export function postInput(body, creating) {
  const fields = ['title', 'content', 'tags', 'coverImage', 'status'];
  if (!body || !Object.keys(body).length || Object.keys(body).some(k => !fields.includes(k))) {
    throw new HttpError(400, 'Supply only editable post fields');
  }
  const data = {};
  if (creating || Object.hasOwn(body, 'title')) data.title = requiredText(body.title, 'title', 300);
  if (creating || Object.hasOwn(body, 'content')) {
    requiredText(body.content, 'content');
    data.content = body.content;
    const text = body.content.replace(/\s+/gu, ' ').trim();
    data.excerpt = text.slice(0, 250).replace(/[\uD800-\uDBFF]$/, '');
  }
  if (Object.hasOwn(body, 'status')) {
    if (!['draft', 'published'].includes(body.status)) throw new HttpError(400, 'Invalid status');
    data.status = body.status;
  }
  if (Object.hasOwn(body, 'coverImage')) {
    const url = body.coverImage;
    if (url !== '' && (typeof url !== 'string' || !URL.canParse(url) ||
        !['http:', 'https:'].includes(new URL(url).protocol))) {
      throw new HttpError(400, 'Expected HTTP or HTTPS cover URL');
    }
    data.coverImage = url;
  }
  if (creating || Object.hasOwn(body, 'tags')) {
    if (!Array.isArray(body.tags) || !body.tags.length || body.tags.length > 20) {
      throw new HttpError(400, 'Supply 1 to 20 tags');
    }
    data.tags = [...new Set(body.tags.map(t => requiredText(t, 'tag', 64).toLowerCase()))];
  }
  return data;
}
