import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { securityHeaders } from './middleware/securityHeaders';
import { authRateLimiter, apiRateLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/auth';
import folderRoutes from './routes/folders';
import noteRoutes from './routes/notes';
import tagRoutes, { noteTagRouter } from './routes/tags';
import { User } from './models/User';
import { seed } from './seed/seed';

const app = express();

// Security headers
app.use(securityHeaders);

// Middleware
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));
app.use(express.json({ limit: '1mb' }));

// Global API rate limit
app.use('/api', apiRateLimiter);

// Auth routes with stricter rate limiting
app.use('/api/auth/login', authRateLimiter);
app.use('/api/auth/register', authRateLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/notes/:noteId/tags', noteTagRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Error handler (must be last)
app.use(errorHandler);

async function start() {
  await connectDatabase();

  // Seed if no users exist and seeding is enabled
  if (env.SEED_DATABASE) {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await seed();
    }
  }

  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
