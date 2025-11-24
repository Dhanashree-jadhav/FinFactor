/**
 * Routes for APOD API endpoints
 * Maps HTTP endpoints to controller functions
 */

const express = require('express');
const router = express.Router();
const apodController = require('../controllers/apodController');

/**
 * GET /api/apod/today
 * Retrieves today's Astronomy Picture of the Day
 */
router.get('/today', apodController.getTodayApod);

/**
 * GET /api/apod/date?date=YYYY-MM-DD
 * Retrieves APOD for a specific date
 * Query parameter: date (required, format: YYYY-MM-DD)
 */
router.get('/date', apodController.getApodByDate);

/**
 * GET /api/apod/recent
 * Retrieves the last 10 days of APOD entries
 */
router.get('/recent', apodController.getRecentApods);

module.exports = router;
