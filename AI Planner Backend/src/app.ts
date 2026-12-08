import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/error';
import authRoutes from './routes/auth';
import tripRoutes from './routes/trips';
import destinationRoutes from './routes/destinations';

export const app = express();

app.set('trust proxy', 1); // correct client IPs behind a proxy (Render, Railway, Nginx)
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN.split(','), credentials: true }));
app.use(express.json({ limit: '100kb' }));
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, ai: env.AI_PROVIDER, places: Boolean(env.GOOGLE_MAPS_API_KEY) });
});
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/destinations', destinationRoutes);

app.use(notFound);
app.use(errorHandler);
