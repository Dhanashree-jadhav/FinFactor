/**
 * Unit tests for APOD Service
 * Tests specific examples and error handling scenarios
 */

const axios = require('axios');
const apodService = require('../../services/apodService');
const config = require('../../config/config');

// Mock axios to avoid actual API calls during testing
jest.mock('axios');

describe('APOD Service Unit Tests', () => {
  beforeEach(() => {
    // Clear cache before each test
    apodService._cache.clear();
    jest.clearAllMocks();
  });

  describe('fetchTodayApod()', () => {
    test('should return today\'s date in the response', async () => {
      const today = new Date().toISOString().split('T')[0];
      const mockApodData = {
        date: today,
        title: 'Today\'s APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      const result = await apodService.fetchTodayApod();

      expect(result.date).toBe(today);
      expect(result.title).toBe('Today\'s APOD');
    });

    test('should include cached flag as false on first fetch', async () => {
      const today = new Date().toISOString().split('T')[0];
      const mockApodData = {
        date: today,
        title: 'Today\'s APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      const result = await apodService.fetchTodayApod();

      expect(result.cached).toBe(false);
    });
  });

  describe('fetchApodByDate()', () => {
    test('should fetch APOD for a specific date', async () => {
      const testDate = '2024-01-15';
      const mockApodData = {
        date: testDate,
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      const result = await apodService.fetchApodByDate(testDate);

      expect(result.date).toBe(testDate);
      expect(axios.get).toHaveBeenCalledWith(
        config.NASA_API_URL,
        expect.objectContaining({
          params: expect.objectContaining({
            api_key: config.NASA_API_KEY,
            date: testDate
          })
        })
      );
    });

    test('should return cached data on second request for same date', async () => {
      const testDate = '2024-01-15';
      const mockApodData = {
        date: testDate,
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      // First fetch
      const result1 = await apodService.fetchApodByDate(testDate);
      expect(result1.cached).toBe(false);

      // Second fetch - should use cache
      const result2 = await apodService.fetchApodByDate(testDate);
      expect(result2.cached).toBe(true);
      expect(result2.date).toBe(testDate);

      // Axios should only be called once
      expect(axios.get).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Handling', () => {
    test('should handle NASA API errors with error response', async () => {
      const testDate = '2024-01-15';
      const errorResponse = {
        response: {
          status: 400,
          data: {
            error: 'Invalid date format'
          }
        }
      };

      axios.get.mockRejectedValue(errorResponse);

      await expect(apodService.fetchApodByDate(testDate)).rejects.toThrow('Invalid date format');
    });

    test('should handle network errors when NASA API is unreachable', async () => {
      const testDate = '2024-01-15';
      const networkError = {
        request: {},
        message: 'Network Error'
      };

      axios.get.mockRejectedValue(networkError);

      await expect(apodService.fetchApodByDate(testDate)).rejects.toThrow('NASA API is unreachable');
    });

    test('should propagate unexpected errors', async () => {
      const testDate = '2024-01-15';
      const unexpectedError = new Error('Unexpected error');

      axios.get.mockRejectedValue(unexpectedError);

      await expect(apodService.fetchApodByDate(testDate)).rejects.toThrow('Unexpected error');
    });
  });

  describe('Cache Integration', () => {
    test('should store fetched data in cache', async () => {
      const testDate = '2024-01-15';
      const mockApodData = {
        date: testDate,
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      await apodService.fetchApodByDate(testDate);

      // Check that cache has the entry
      const cacheKey = `apod:${testDate}`;
      expect(apodService._cache.has(cacheKey)).toBe(true);
    });

    test('should use cache for subsequent requests', async () => {
      const testDate = '2024-01-15';
      const mockApodData = {
        date: testDate,
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockResolvedValue({ data: mockApodData });

      // First request
      await apodService.fetchApodByDate(testDate);
      expect(axios.get).toHaveBeenCalledTimes(1);

      // Second request - should use cache
      await apodService.fetchApodByDate(testDate);
      expect(axios.get).toHaveBeenCalledTimes(1); // Still only called once
    });
  });

  describe('fetchRecentApods()', () => {
    test('should fetch multiple APOD entries', async () => {
      const mockApodData = {
        title: 'Test APOD',
        explanation: 'Test explanation',
        url: 'https://example.com/image.jpg',
        media_type: 'image',
        service_version: 'v1'
      };

      axios.get.mockImplementation((url, options) => {
        return Promise.resolve({
          data: {
            ...mockApodData,
            date: options.params.date
          }
        });
      });

      const result = await apodService.fetchRecentApods(5);

      expect(result).toHaveLength(5);
      expect(axios.get).toHaveBeenCalledTimes(5);
    });

    test('should continue fetching even if one date fails', async () => {
      let callCount = 0;
      axios.get.mockImplementation((url, options) => {
        callCount++;
        // Fail on the second call
        if (callCount === 2) {
          return Promise.reject(new Error('API Error'));
        }
        return Promise.resolve({
          data: {
            date: options.params.date,
            title: 'Test APOD',
            explanation: 'Test explanation',
            url: 'https://example.com/image.jpg',
            media_type: 'image',
            service_version: 'v1'
          }
        });
      });

      const result = await apodService.fetchRecentApods(3);

      // Should have 2 successful entries (1st and 3rd)
      expect(result.length).toBe(2);
      expect(axios.get).toHaveBeenCalledTimes(3);
    });
  });
});
