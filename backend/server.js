/**
 * Main entry point for NASA APOD Explorer backend
 * Sets up Express server with middleware and routes
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/config');
const apodRoutes = require('./routes/apodRoutes');

// Initialize Express application
const app = express();

// Middleware Configuration
// Parse JSON request bodies
app.use(express.json());

// Enable CORS for frontend access
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173', // Vite default port
  credentials: true
}));

// HTTP request logging
app.use(morgan('dev'));

// Mount API routes
app.use('/api/apod', apodRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString() 
  });
});

// Global error handler middleware
// Must be defined after all routes
app.use((err, req, res, next) => {
  // Log error details for debugging
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Determine status code
  const statusCode = err.statusCode || 500;
  
  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'An unexpected error occurred. Please try again.',
      code: err.code || 'INTERNAL_ERROR'
    }
  });
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.path} not found`,
      code: 'NOT_FOUND'
    }
  });
});

// Start server
const PORT = config.PORT;
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🚀 NASA APOD Explorer Backend Server`);
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🔗 API endpoints available at http://localhost:${PORT}/api/apod`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log('='.repeat(50));
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  process.exit(0);
});

module.exports = app; // Export for testing purposes
