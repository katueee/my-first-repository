import path from 'path';

export const config = {
  port: parseInt(process.env['PORT'] || '3000', 10),
  nodeEnv: process.env['NODE_ENV'] || 'development',
  jwt: {
    secret: process.env['JWT_SECRET'] || 'dev-jwt-secret-change-in-production',
    refreshSecret: process.env['JWT_REFRESH_SECRET'] || 'dev-refresh-secret-change-in-production',
    accessTokenExpiry: '15m',
    refreshTokenExpiry: '7d',
  },
  upload: {
    dir: process.env['UPLOAD_DIR'] || path.join(__dirname, '../../uploads'),
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
  },
  ai: {
    provider: process.env['AI_PROVIDER'] || 'mock',
  },
} as const;
