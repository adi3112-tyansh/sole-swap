/**
 * SoleSwap Server Entry Point
 * Express application serving REST API and static client assets
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

// Ensure database schema is ready
require('./db/database');

const authRoutes = require('./routes/authRoutes');
const sneakerRoutes = require('./routes/sneakerRoutes');
const orderRoutes = require('./routes/orderRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded sneaker images
const uploadsPath = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/sneakers', sneakerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'SoleSwap Sneaker Marketplace API',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend client static files
const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

// Client-side routing fallback: serve index.html for unrecognized routes (SPA support)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: `API route ${req.originalUrl} not found.` });
  }
  res.sendFile(path.join(clientPath, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error stack:', err);
  if (err.message && err.message.includes('Only image files')) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`
╔═════════════════════════════════════════════════════════════════╗
║                                                                 ║
║   👟 SOLESWAP - HYPED SNEAKER RESALE MARKETPLACE                ║
║                                                                 ║
║   🚀 Server running on: http://localhost:${PORT}                 ║
║   🌐 Frontend client:   http://localhost:${PORT}                 ║
║   📡 API Base URL:      http://localhost:${PORT}/api             ║
║                                                                 ║
║   🔑 Demo Credentials:                                          ║
║      Email:    demo@soleswap.com                                ║
║      Password: password123                                      ║
║                                                                 ║
╚═════════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
