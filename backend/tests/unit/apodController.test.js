/**
 * Unit tests for APOD Controller
 * Tests specific examples and edge cases
 */

const request = require('supertest');
const express = require('express');
const { getTodayApod, getApodByDate, getRecentApods, isValidDateFormat } = require('../../controllers/apodController');
const apodService = require('../../services/apodService');

// Mock the apodService
jest.mock('../../services/apodService');

// Create a test Express app
function createTestApp() {
  const app = express();
  app.use(express.json());
  app.get('/api/apod/today', getTodayApod);
  app.get('/api/apod/date', getApodByDate);
  app.get('/api/apod/recent', getRecentApods);
  return app;
}

describe('APOD Controller Unit Tests', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
    jest.clearAllMocks();
  });

  describe('getTodayApod', () => {
    test('should return 200 with data for successful request', async () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        cached: false
      };

      apodService.fetchTodayApod.mockResolvedValue(mockApodData);

      const response = await request(app).get('/api/apod/today');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockApodData);
      expect(response.body.cached).toBe(false);
    });

    test('should handle service errors', async () => {
      const error = new Error('Service error');
      error.isNetworkError = true;

      apodService.fetchTodayApod.mockRejectedValue(error);

      const response = await request(app).get('/api/apod/today');

      expect(response.status).toBe(503);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toBeDefined();
    });
  });

  describe('getApodByDate', () => {
    test('should validate date format', async () => {
      const response = await request(app)
        .get('/api/apod/date')
        .query({ date: 'invalid-date' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid date format');
      expect(response.body.error.code).toBe('INVALID_INPUT');
    });

    test('should return 400 for invalid dates with correct format', async () => {
      const response = await request(app)
        .get('/api/apod/date')
        .query({ date: '2024-13-01' }); // Invalid month

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    test('should return 400 when date parameter is missing', async () => {
      const response = await request(app).get('/api/apod/date');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Date parameter is required');
    });

    test('should return 200 with data for valid date', async () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        cached: true
      };

      apodService.fetchApodByDate.mockResolvedValue(mockApodData);

      const response = await request(app)
        .get('/api/apod/date')
        .query({ date: '2024-01-15' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockApodData);
      expect(response.body.cached).toBe(true);
    });
  });

  describe('getRecentApods', () => {
    test('should return 200 with array of APODs', async () => {
      const mockApods = [
        {
          date: '2024-01-15',
          title: 'APOD 1',
          explanation: 'Explanation 1',
          url: 'https://example.com/image1.jpg',
          media_type: 'image'
        },
        {
          date: '2024-01-14',
          title: 'APOD 2',
          explanation: 'Explanation 2',
          url: 'https://example.com/image2.jpg',
          media_type: 'image'
        }
      ];

      apodService.fetchRecentApods.mockResolvedValue(mockApods);

      const response = await request(app).get('/api/apod/recent');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockApods);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should handle service errors', async () => {
      const error = new Error('Service error');
      apodService.fetchRecentApods.mockRejectedValue(error);

      const response = await request(app).get('/api/apod/recent');

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('Error handling', () => {
    test('should return proper status codes for different error types', async () => {
      // Test NASA API error
      const apiError = new Error('NASA API error');
      apiError.isApiError = true;
      apiError.statusCode = 404;

      apodService.fetchApodByDate.mockRejectedValue(apiError);

      const response = await request(app)
        .get('/api/apod/date')
        .query({ date: '2024-01-15' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NASA_API_ERROR');
    });

    test('should return 503 for network errors', async () => {
      const networkError = new Error('Network error');
      networkError.isNetworkError = true;

      apodService.fetchTodayApod.mockRejectedValue(networkError);

      const response = await request(app).get('/api/apod/today');

      expect(response.status).toBe(503);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
    });

    test('should return 500 for unexpected errors', async () => {
      const unexpectedError = new Error('Unexpected error');

      apodService.fetchTodayApod.mockRejectedValue(unexpectedError);

      const response = await request(app).get('/api/apod/today');

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INTERNAL_ERROR');
    });
  });

  describe('isValidDateFormat', () => {
    test('should accept valid YYYY-MM-DD dates', () => {
      expect(isValidDateFormat('2024-01-15')).toBe(true);
      expect(isValidDateFormat('1995-06-16')).toBe(true);
      expect(isValidDateFormat('2030-12-31')).toBe(true);
    });

    test('should reject invalid date formats', () => {
      expect(isValidDateFormat('2024/01/15')).toBe(false);
      expect(isValidDateFormat('15-01-2024')).toBe(false);
      expect(isValidDateFormat('2024-1-15')).toBe(false);
      expect(isValidDateFormat('2024-01')).toBe(false);
      expect(isValidDateFormat('invalid')).toBe(false);
      expect(isValidDateFormat('')).toBe(false);
    });

    test('should reject invalid dates with correct format', () => {
      expect(isValidDateFormat('2024-13-01')).toBe(false); // Invalid month
      expect(isValidDateFormat('2024-00-01')).toBe(false); // Invalid month
      expect(isValidDateFormat('2024-01-32')).toBe(false); // Invalid day
      expect(isValidDateFormat('2024-02-30')).toBe(false); // Invalid day for February
    });

    test('should reject non-string inputs', () => {
      expect(isValidDateFormat(null)).toBe(false);
      expect(isValidDateFormat(undefined)).toBe(false);
      expect(isValidDateFormat(12345)).toBe(false);
      expect(isValidDateFormat({})).toBe(false);
      expect(isValidDateFormat([])).toBe(false);
    });
  });
});
