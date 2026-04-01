require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const { rateLimit } = require('./middleware/rateLimit');
const authRoutes = require('./routes/auth');
const templateRoutes = require('./routes/templates');
const publicRoutes = require('./routes/public');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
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
app.use('/api/templates', templateRoutes);

// Public pages (multi-page landing)
app.use('/api/public', publicRoutes);

// Protected test route (example)
app.get('/api/protected', require('./middleware/auth').protect, (req, res) => {
  res.json({
    success: true,
    message: 'This is a protected route',
    user: req.user
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack || err);
  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Landing Page CMS API running on port ${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`📄 Templates: http://localhost:${PORT}/api/templates`);
});

module.exports = app;
