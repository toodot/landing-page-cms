require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/database');
const { rateLimit } = require('./middleware/rateLimit');
const authRoutes = require('./routes/auth');
// const templatesRoutes = require('./routes/templates');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5174',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting (100 requests per 15 minutes per IP)
app.use('/api/', rateLimit(15 * 60 * 1000, 100));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Landing Page CMS API is running',
    timestamp: new Date().toISOString()
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Templates routes
// app.use('/api/templates', templatesRoutes);

// Protected test route (example)
app.get('/api/protected', require('./middleware/auth').protect, (req, res) => {
  res.json({
    success: true,
    message: 'This is a protected route',
    user: req.user
  });
});

// Serve static frontend files
app.use(express.static(path.resolve(__dirname, '../frontend')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Landing Page CMS API running on port ${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`📄 Templates: http://localhost:${PORT}/api/templates`);
});

module.exports = app;
