require('dotenv').config();

/**
 * Configuration module for NASA APOD Explorer backend
 * Centralizes environment variables and provides startup validation
 */

// Validate that NASA API key is present
if (!process.env.NASA_API_KEY) {
  console.error('ERROR: NASA_API_KEY environment variable is not set.');
  console.error('Please create a .env file with NASA_API_KEY or set it in your environment.');
  process.exit(1);
}

const config = {
  // NASA API Configuration
  NASA_API_KEY: process.env.NASA_API_KEY,
  NASA_API_URL: 'https://api.nasa.gov/planetary/apod',
  
  // Server Configuration
  PORT: process.env.PORT || 3000,
  
  // Cache Configuration
  CACHE_TTL: parseInt(process.env.CACHE_TTL) || 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  CACHE_MAX_SIZE: parseInt(process.env.CACHE_MAX_SIZE) || 100
};

// Log successful configuration load (excluding sensitive data)
console.log('Configuration loaded successfully');
console.log(`- NASA API URL: ${config.NASA_API_URL}`);
console.log(`- Server Port: ${config.PORT}`);
console.log(`- Cache TTL: ${config.CACHE_TTL}ms (${config.CACHE_TTL / (60 * 60 * 1000)} hours)`);
console.log(`- Cache Max Size: ${config.CACHE_MAX_SIZE} entries`);

module.exports = config;
