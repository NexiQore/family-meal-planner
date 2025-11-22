// Family Meal Planner - Backend Server
// Entry point for Express API server

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Family Meal Planner API',
    version: '0.1.0',
    endpoints: {
      health: '/health',
      api: '/api/*'
    },
    frontend: 'http://localhost:3001'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
import authRoutes from './routes/auth';
import profileRoutes from './routes/profiles';
import chatRoutes from './routes/chat';
import mealRoutes from './routes/meals';
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/meals', mealRoutes);

// TODO: Add more route handlers
// - /api/profiles/* - Profile routes
// - /api/chat/* - Chat routes
// - /api/week-plan/* - Week plan routes
// - /api/recipes/* - Recipe routes
// - /api/shopping-list/* - Shopping list routes

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
});

