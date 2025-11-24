/**
 * Service layer for NASA APOD API integration
 * Handles business logic, cache interaction, and external API communication
 */

const axios = require('axios');
const config = require('../config/config');
const Cache = require('../utils/cache');

// Initialize cache with configuration
const cache = new Cache(config.CACHE_MAX_SIZE, config.CACHE_TTL);

/**
 * Makes HTTP request to NASA APOD API for a specific date
 * @param {string} date - Date in YYYY-MM-DD format (optional)
 * @returns {Promise<Object>} APOD data from NASA API
 * @throws {Error} If NASA API request fails
 */
async function callNasaApi(date = null) {
  try {
    const params = {
      api_key: config.NASA_API_KEY
    };

    if (date) {
      params.date = date;
    }

    const response = await axios.get(config.NASA_API_URL, {
      params,
      timeout: 10000 // 10 second timeout
    });

    return response.data;
  } catch (error) {
    // Handle different types of errors
    if (error.response) {
      // NASA API returned an error response
      const status = error.response.status;
      const message = error.response.data?.msg || error.response.data?.error || 'NASA API error';
      
      const apiError = new Error(message);
      apiError.statusCode = status;
      apiError.isApiError = true;
      throw apiError;
    } else if (error.request) {
      // Request was made but no response received
      const networkError = new Error('NASA API is unreachable. Please check your network connection.');
      networkError.statusCode = 503;
      networkError.isNetworkError = true;
      throw networkError;
    } else {
      // Something else went wrong
      throw error;
    }
  }
}

/**
 * Fetches today's APOD with cache integration
 * @returns {Promise<Object>} Today's APOD data with cached flag
 */
async function fetchTodayApod() {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  return fetchApodByDate(today);
}

/**
 * Fetches APOD for a specific date with cache integration
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {Promise<Object>} APOD data with cached flag
 */
async function fetchApodByDate(date) {
  const cacheKey = `apod:${date}`;

  // Check cache first
  if (cache.has(cacheKey)) {
    const cachedData = cache.get(cacheKey);
    return {
      ...cachedData,
      cached: true
    };
  }

  // Fetch from NASA API
  const apodData = await callNasaApi(date);

  // Store in cache
  cache.set(cacheKey, apodData);

  return {
    ...apodData,
    cached: false
  };
}

/**
 * Fetches multiple recent APOD entries
 * @param {number} count - Number of recent entries to retrieve (default: 10)
 * @returns {Promise<Array>} Array of APOD data objects
 */
async function fetchRecentApods(count = 10) {
  const apods = [];
  const today = new Date();

  // Fetch APODs for the last 'count' days
  for (let i = 0; i < count; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateString = date.toISOString().split('T')[0];

    try {
      const apodData = await fetchApodByDate(dateString);
      apods.push(apodData);
    } catch (error) {
      // Log error but continue fetching other dates
      console.error(`Failed to fetch APOD for ${dateString}:`, error.message);
      // Don't add failed entries to the result
    }
  }

  return apods;
}

module.exports = {
  callNasaApi,
  fetchTodayApod,
  fetchApodByDate,
  fetchRecentApods,
  // Export cache for testing purposes
  _cache: cache
};
