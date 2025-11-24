/**
 * Property-based tests for APOD Controller
 * Tests universal properties that should hold across all inputs
 */

const fc = require('fast-check');
const request = require('supertest');
const express = require('express');
const { isValidDateFormat, getTodayApod, getApodByDate, getRecentApods } = require('../../controllers/apodController');
const apodService = require('../../services/apodService');

// Mock the apodService to avoid real API calls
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

describe('APOD Controller Property Tests', () => {
  /**
   * Feature: nasa-apod-explorer, Property 4: Date format validation
   * Validates: Requirements 2.2, 2.3, 7.4
   * 
   * For any string input to the date endpoint, the backend should accept only 
   * strings matching YYYY-MM-DD format and reject all other formats with a 400 status code.
   */
  describe('Property 4: Date format validation', () => {
    test('should accept only valid YYYY-MM-DD format dates', () => {
      fc.assert(
        fc.property(
          // Generate valid dates in YYYY-MM-DD format
          fc.date({ min: new Date('1995-06-16'), max: new Date('2030-12-31') }),
          (date) => {
            const dateString = date.toISOString().split('T')[0];
            const result = isValidDateFormat(dateString);
            expect(result).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should reject invalid date formats', () => {
      fc.assert(
        fc.property(
          // Generate various invalid date strings
          fc.oneof(
            // Wrong separators
            fc.tuple(fc.integer({ min: 1995, max: 2030 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 28 }))
              .map(([y, m, d]) => `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`),
            // Missing parts
            fc.tuple(fc.integer({ min: 1995, max: 2030 }), fc.integer({ min: 1, max: 12 }))
              .map(([y, m]) => `${y}-${String(m).padStart(2, '0')}`),
            // Wrong order (DD-MM-YYYY)
            fc.tuple(fc.integer({ min: 1, max: 28 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1995, max: 2030 }))
              .map(([d, m, y]) => `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`),
            // Random strings
            fc.string({ minLength: 1, maxLength: 20 }).filter(s => !/^\d{4}-\d{2}-\d{2}$/.test(s)),
            // Empty or null-like
            fc.constantFrom('', ' ', 'null', 'undefined'),
            // Invalid dates with correct format
            fc.constantFrom('2024-13-01', '2024-00-01', '2024-01-32', '2024-02-30')
          ),
          (invalidDate) => {
            const result = isValidDateFormat(invalidDate);
            expect(result).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should reject non-string inputs', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.integer(),
            fc.boolean(),
            fc.constant(null),
            fc.constant(undefined),
            fc.object(),
            fc.array(fc.anything())
          ),
          (nonString) => {
            const result = isValidDateFormat(nonString);
            expect(result).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });


  /**
   * Feature: nasa-apod-explorer, Property 10: Successful request status code
   * Validates: Requirements 5.4
   * 
   * For any valid request to any backend endpoint, when processed successfully, 
   * the response should have a 200 status code and contain JSON data.
   */
  describe('Property 10: Successful request status code', () => {
    let app;

    beforeEach(() => {
      app = createTestApp();
      jest.clearAllMocks();
    });

    test('should return 200 status code for successful getTodayApod requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            date: fc.date({ min: new Date('1995-06-16'), max: new Date('2030-12-31') })
              .map(d => d.toISOString().split('T')[0]),
            title: fc.string({ minLength: 1, maxLength: 100 }),
            explanation: fc.string({ minLength: 10, maxLength: 500 }),
            url: fc.webUrl(),
            media_type: fc.constantFrom('image', 'video')
          }),
          async (mockApodData) => {
            // Mock successful service response
            apodService.fetchTodayApod.mockResolvedValue({
              ...mockApodData,
              cached: false
            });

            const response = await request(app).get('/api/apod/today');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('data');
            expect(typeof response.body.data).toBe('object');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return 200 status code for successful getApodByDate requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            date: fc.date({ min: new Date('1995-06-16'), max: new Date('2030-12-31') })
              .map(d => d.toISOString().split('T')[0]),
            title: fc.string({ minLength: 1, maxLength: 100 }),
            explanation: fc.string({ minLength: 10, maxLength: 500 }),
            url: fc.webUrl(),
            media_type: fc.constantFrom('image', 'video')
          }),
          async (mockApodData) => {
            // Mock successful service response
            apodService.fetchApodByDate.mockResolvedValue({
              ...mockApodData,
              cached: false
            });

            const response = await request(app)
              .get('/api/apod/date')
              .query({ date: mockApodData.date });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('data');
            expect(typeof response.body.data).toBe('object');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return 200 status code for successful getRecentApods requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              date: fc.date({ min: new Date('1995-06-16'), max: new Date('2030-12-31') })
                .map(d => d.toISOString().split('T')[0]),
              title: fc.string({ minLength: 1, maxLength: 100 }),
              explanation: fc.string({ minLength: 10, maxLength: 500 }),
              url: fc.webUrl(),
              media_type: fc.constantFrom('image', 'video')
            }),
            { minLength: 1, maxLength: 10 }
          ),
          async (mockApods) => {
            // Mock successful service response
            apodService.fetchRecentApods.mockResolvedValue(mockApods);

            const response = await request(app).get('/api/apod/recent');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('data');
            expect(Array.isArray(response.body.data)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Feature: nasa-apod-explorer, Property 11: Error response format
   * Validates: Requirements 5.5, 7.2
   * 
   * For any error condition during request processing, the backend should return 
   * an appropriate HTTP status code (4xx or 5xx) with an error object containing 
   * a message field in the response body.
   */
  describe('Property 11: Error response format', () => {
    let app;

    beforeEach(() => {
      app = createTestApp();
      jest.clearAllMocks();
    });

    test('should return proper error format for invalid date inputs (400)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.oneof(
            // Invalid date formats
            fc.string({ minLength: 1, maxLength: 20 }).filter(s => !/^\d{4}-\d{2}-\d{2}$/.test(s)),
            fc.constantFrom('2024-13-01', '2024-00-01', '2024-01-32', 'invalid-date', ''),
            // Wrong separators
            fc.tuple(fc.integer({ min: 1995, max: 2030 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 28 }))
              .map(([y, m, d]) => `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`)
          ),
          async (invalidDate) => {
            const response = await request(app)
              .get('/api/apod/date')
              .query({ date: invalidDate });

            // Should return 400 for invalid input
            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('success', false);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toHaveProperty('message');
            expect(typeof response.body.error.message).toBe('string');
            expect(response.body.error.message.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return proper error format for missing date parameter (400)', async () => {
      const response = await request(app).get('/api/apod/date');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('code');
      expect(typeof response.body.error.message).toBe('string');
    });

    test('should return proper error format for service errors (5xx)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            errorMessage: fc.string({ minLength: 5, maxLength: 100 }),
            isNetworkError: fc.boolean(),
            statusCode: fc.constantFrom(500, 503)
          }),
          async (errorConfig) => {
            // Mock service error
            const error = new Error(errorConfig.errorMessage);
            if (errorConfig.isNetworkError) {
              error.isNetworkError = true;
            }
            error.statusCode = errorConfig.statusCode;

            apodService.fetchTodayApod.mockRejectedValue(error);

            const response = await request(app).get('/api/apod/today');

            // Should return 5xx status code
            expect(response.status).toBeGreaterThanOrEqual(500);
            expect(response.status).toBeLessThan(600);
            expect(response.body).toHaveProperty('success', false);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toHaveProperty('message');
            expect(typeof response.body.error.message).toBe('string');
            expect(response.body.error.message.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('should return proper error format for NASA API errors', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            errorMessage: fc.string({ minLength: 5, maxLength: 100 }),
            statusCode: fc.constantFrom(400, 404, 429, 500)
          }),
          async (errorConfig) => {
            // Mock NASA API error
            const error = new Error(errorConfig.errorMessage);
            error.isApiError = true;
            error.statusCode = errorConfig.statusCode;

            apodService.fetchApodByDate.mockRejectedValue(error);

            const response = await request(app)
              .get('/api/apod/date')
              .query({ date: '2024-01-01' });

            // Should return appropriate status code
            expect(response.status).toBeGreaterThanOrEqual(400);
            expect(response.body).toHaveProperty('success', false);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toHaveProperty('message');
            expect(response.body.error).toHaveProperty('code');
            expect(typeof response.body.error.message).toBe('string');
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
