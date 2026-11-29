import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Nita@1234',
    database: process.env.DB_NAME || 'construction_tracker',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev_construction_secret_2026',
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  uploadDir: path.resolve(__dirname, '../../uploads'),
  whatsapp: {
    mode: (process.env.WHATSAPP_MODE || 'DEEP_LINK') as 'DEEP_LINK' | 'CLOUD_API',
    token: process.env.WHATSAPP_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  },
};
