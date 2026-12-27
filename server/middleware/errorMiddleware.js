export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.code === 11000) {
    return res.status(409).json({ message: err.keyPattern?.email ? 'Email already registered' : 'Duplicate value' });
  }
  if (err.status === 413) return res.status(413).json({ message: 'Body too large' });
  if (err.status === 415) return res.status(415).json({ message: 'Unsupported encoding' });
  if (err.status === 400 || err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Invalid request' });
  }
  res.status(500).json({ message: 'Internal server error' });
}
