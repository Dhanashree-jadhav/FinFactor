/**
 * Controller layer for APOD API endpoints
 * Handles HTTP request/response cycle, validates input, and delegates to services
 */

const apodService = require('../services/apodService');

/**
 * Validates date format (YYYY-MM-DD)
 * @param {string} dateString - Date string to validate
 * @returns {boolean} True if valid, false otherwise
 */
function isValidDateFormat(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return false;
  }

  // Check format with regex: YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }

  // Validate that it's a real date
  const date = new Date(dateString);
  const timestamp = date.getTime();
  
  if (isNaN(timestamp)) {
    return false;
  }

  // Verify the date string matches the parsed date (catches invalid dates like 2024-13-01)
  const [year, month, day] = dateString.split('-').map(Number);
  return date.getUTCFullYear() === year && 
         date.getUTCMonth() === month - 1 && 
         date.getUTCDate() === day;
}

/**
 * GET /api/apod/today
 * Retrieves today's APOD
 */
async function getTodayApod(req, res) {
  try {
    const apodData = await apodService.fetchTodayApod();
    
    res.status(200).json({
      success: true,
      data: apodData,
      cached: apodData.cached || false
    });
  } catch (error) {
    handleError(error, res);
  }
}

/**
 * GET /api/apod/date?date=YYYY-MM-DD
 * Retrieves APOD for a specific date
 */
async function getApodByDate(req, res) {
  try {
    const { date } = req.query;

    // Validate date parameter is provided
    if (!date) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Date parameter is required',
          code: 'INVALID_INPUT'
        }
      });
    }

    // Validate date format
    if (!isValidDateFormat(date)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid date format. Expected YYYY-MM-DD',
          code: 'INVALID_INPUT'
        }
      });
    }

    const apodData = await apodService.fetchApodByDate(date);
    
    res.status(200).json({
      success: true,
      data: apodData,
      cached: apodData.cached || false
    });
  } catch (error) {
    handleError(error, res);
  }
}

/**
 * GET /api/apod/recent
 * Retrieves recent APOD entries (last 10 days)
 */
async function getRecentApods(req, res) {
  try {
    const apods = await apodService.fetchRecentApods(10);
    
    res.status(200).json({
      success: true,
      data: apods
    });
  } catch (error) {
    handleError(error, res);
  }
}

/**
 * Centralized error handler
 * Maps errors to appropriate HTTP status codes and response formats
 */
function handleError(error, res) {
  console.error('Controller error:', error);

  // Handle NASA API errors
  if (error.isApiError) {
    return res.status(error.statusCode || 500).json({
      success: false,
      error: {
        message: error.message,
        code: 'NASA_API_ERROR'
      }
    });
  }

  // Handle network errors
  if (error.isNetworkError) {
    return res.status(503).json({
      success: false,
      error: {
        message: 'NASA API is currently unavailable. Please try again later.',
        code: 'SERVICE_UNAVAILABLE'
      }
    });
  }

  // Handle generic errors
  res.status(500).json({
    success: false,
    error: {
      message: 'An unexpected error occurred. Please try again.',
      code: 'INTERNAL_ERROR'
    }
  });
}

module.exports = {
  getTodayApod,
  getApodByDate,
  getRecentApods,
  isValidDateFormat // Export for testing
};
