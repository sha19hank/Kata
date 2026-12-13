import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  get databaseUrl(): string {
    return process.env.DATABASE_URL || 'file:./dev.db';
  },
  get jwtSecret(): string {
    return process.env.JWT_SECRET || 'dev-secret-change-me-in-production';
  },
  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN || '1d';
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
