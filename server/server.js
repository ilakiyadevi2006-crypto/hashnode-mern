import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

dotenv.config({ quiet: true });
const { MONGODB_URI, JWT_SECRET, PORT = '5000', CLIENT_ORIGIN } = process.env;

try {
  if (!MONGODB_URI || !Number.isInteger(+PORT) || +PORT < 1 || +PORT > 65535) throw new Error();
  if (process.env.NODE_ENV === 'production') {
    if (!CLIENT_ORIGIN || !CLIENT_ORIGIN.startsWith('https://') ||
        new URL(CLIENT_ORIGIN).origin !== CLIENT_ORIGIN ||
        !MONGODB_URI.startsWith('mongodb+srv://')) throw new Error();
  }
  const app = createApp(JWT_SECRET, CLIENT_ORIGIN);
  await connectDB(MONGODB_URI);
  app.listen(Number(PORT), process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1', () => console.log('API listening on port', PORT))
    .on('error', () => {
      console.error('Unable to listen. Check PORT.');
      process.exit(1);
    });
} catch {
  console.error('Startup failed. Check MongoDB, indexes, PORT, CLIENT_ORIGIN and JWT_SECRET (32+ bytes).');
  process.exit(1);
}
