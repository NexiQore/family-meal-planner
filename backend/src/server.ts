// Family Meal Planner - Backend Server
// Entry point for Express API server

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = Number(process.env.API_PORT || 3000);
const demoMode = process.env.DEMO_MODE === 'true';
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
const serveFrontend = process.env.SERVE_FRONTEND === 'true' && fs.existsSync(frontendDist);

if (demoMode) {
  app.use((_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "frame-ancestors 'self' http://localhost:* http://127.0.0.1:*"
    );
    res.removeHeader('X-Frame-Options');
    next();
  });
}

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root endpoint
if (!serveFrontend) app.get('/', (_req, res) => {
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
import shoppingListRoutes from './routes/shoppingList';
import pantryRoutes from './routes/pantry';
import kochplanRoutes from './routes/kochplan';
import demoRoutes from './routes/demo';
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/shopping-list', shoppingListRoutes);
app.use('/api/pantry', pantryRoutes);
app.use('/api/kochplan', kochplanRoutes);
if (demoMode) app.use('/api/demo', demoRoutes);

// TODO: Add more route handlers
// - /api/profiles/* - Profile routes
// - /api/chat/* - Chat routes
// - /api/week-plan/* - Week plan routes
// - /api/recipes/* - Recipe routes
// - /api/shopping-list/* - Shopping list routes

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route nicht gefunden' } });
});

if (serveFrontend) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path === '/health' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route nicht gefunden' } });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Fehler:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Ein unerwarteter Fehler ist aufgetreten'
    }
  });
});

const onListening = () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
};

if (demoMode) app.listen(PORT, '127.0.0.1', onListening);
else app.listen(PORT, onListening);
