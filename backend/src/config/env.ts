function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'change-me-in-production-use-64-char-random-string') {
    if (process.env.NODE_ENV === 'production') {
      console.warn('WARNING: Using default JWT secret in production. Set JWT_SECRET environment variable.');
    }
    return 'dev-only-jwt-secret-not-for-production';
  }
  return secret;
}

export const env = {
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/markdown-notes',
  JWT_SECRET: getJwtSecret(),
  PORT: parseInt(process.env.PORT || '3000', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  NODE_ENV: process.env.NODE_ENV || 'development',
  SEED_DATABASE: process.env.SEED_DATABASE === 'true',
};
