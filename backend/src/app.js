import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { pool } from './config/db.js';

import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import noticeRoutes from './routes/notices.js';
import applicationsRouter from './routes/applications.js';
import clearanceRouter from './routes/clearance.js';
import adminRouter from './routes/admin.js';
import paymentsRouter from './routes/payments.js';

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationsRouter);
app.use('/api/profile', profileRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/clearance', clearanceRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payments', paymentsRouter);

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch (e) {
    next(e);
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Server error',
  });
});

export default app;