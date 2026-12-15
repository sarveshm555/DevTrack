import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import errorHandler from './middleware/errorHandler.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import AppError from './utils/AppError.js';
import { getDbState } from './config/db.js';

const app = express();

// Trust first proxy (required on Render for accurate rate-limiting & client IP)
app.set('trust proxy', 1);

const getAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL;
  if (!raw) {
    return process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin && origin !== '*');
};

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const allowed = getAllowedOrigins();
      const normalized = origin.replace(/\/+$/, '');
      if (allowed.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new AppError('Not allowed by CORS', 403));
    },
  })
);
app.use(express.json({ limit: '100kb' }));

// Health check routes (exempt from API rate limiting so platform probes stay reliable)
app.get('/', (req, res) => {
  res.json({ success: true, data: 'DevTrack API is running' });
});

app.get('/api/health', (req, res) => {
  const dbState = getDbState();
  if (dbState !== 'connected') {
    return res.status(503).json({
      success: false,
      error: { message: `Database unavailable (${dbState})`, statusCode: 503 },
    });
  }
  return res.json({
    success: true,
    data: {
      status: 'ok',
      database: dbState,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many requests, please try again later.', statusCode: 429 },
  },
});

app.use('/api', apiLimiter);

// API routes
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// 404 handler for unmatched routes
app.use((req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
