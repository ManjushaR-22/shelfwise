/**
 * server.ts
 * Main entry point for ShelfWise Express backend server.
 */

import express from 'express';
import cors from 'cors';
import { seedDatabase } from './db/seed.js';
import { LibraryEngine } from './services/LibraryEngine.js';

import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import borrowRoutes from './routes/borrowRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import dsaRoutes from './routes/dsaRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database & In-Memory DSA Engine
console.log('🚀 Starting ShelfWise Library Server...');
seedDatabase();
LibraryEngine.getInstance().initialize();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/dsa', dsaRoutes);
app.use('/api/reports', reportRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'ShelfWise Smart Library Management System',
    timestamp: new Date().toISOString(),
    dsaEnginesActive: 12,
  });
});

app.listen(PORT, () => {
  console.log(`✅ [ShelfWise] Server running at http://localhost:${PORT}`);
  console.log(`📚 DSA Lab and REST APIs active.`);
});
