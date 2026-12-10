require('dotenv').config();

const envConfig = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  jwt: {
    secret: process.env.JWT_SECRET || 'enterprise_super_secret_travel_key_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },
  db: {
    path: process.env.DB_PATH || 'database/travel.db',
  }
};

module.exports = envConfig;
