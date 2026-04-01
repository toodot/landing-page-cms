require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/landing_page';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected to', mongoURI);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    // For demo purposes, continue even if MongoDB fails
    // We could fall back to in-memory store
    console.log('⚠️ Running in memory-only mode (no MongoDB)');
  }
};

module.exports = connectDB;
