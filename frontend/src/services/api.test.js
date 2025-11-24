import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';

// Mock axios module
vi.mock('axios', () => {
  const mockGet = vi.fn();
  const mockInterceptors = {
    request: { use: vi.fn((success, error) => {}) },
    response: { use: vi.fn((success, error) => {}) },
  };
  
  return {
    default: {
      create: vi.fn(() => ({
        get: mockGet,
        interceptors: mockInterceptors,
      })),
    },
  };
});

describe('API Service', () => {
  let mockAxiosInstance;

  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Get the mocked axios instance
    mockAxiosInstance = axios.create();
  });

  describe('getTodayApod', () => {
    it('should construct correct URL for today\'s APOD', async () => {
      const mockData = {
        success: true,
        data: {
          date: '2024-01-15',
          title: 'Test APOD',
          explanation: 'Test explanation',
          url: 'https://example.com/image.jpg',
          media_type: 'image',
        },
      };

      mockAxiosInstance.get.mockResolvedValue({ data: mockData });

      // Import after mocking
      const { getTodayApod } = await import('./api.js');
      
      await getTodayApod();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/apod/today');
    });

    it('should handle errors when fetching today\'s APOD', async () => {
      const mockError = new Error('Network error');
      mockAxiosInstance.get.mockRejectedValue(mockError);

      const { getTodayApod } = await import('./api.js');

      await expect(getTodayApod()).rejects.toThrow();
    });
  });

  describe('getApodByDate', () => {
    it('should include date parameter in request', async () => {
      const testDate = '2024-01-15';
      const mockData = {
        success: true,
        data: {
          date: testDate,
          title: 'Test APOD',
          explanation: 'Test explanation',
          url: 'https://example.com/image.jpg',
          media_type: 'image',
        },
      };

      mockAxiosInstance.get.mockResolvedValue({ data: mockData });

      const { getApodByDate } = await import('./api.js');
      
      await getApodByDate(testDate);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/apod/date', {
        params: { date: testDate },
      });
    });

    it('should handle errors when fetching APOD by date', async () => {
      const mockError = new Error('Invalid date format');
      mockAxiosInstance.get.mockRejectedValue(mockError);

      const { getApodByDate } = await import('./api.js');

      await expect(getApodByDate('invalid-date')).rejects.toThrow();
    });
  });

  describe('getRecentApods', () => {
    it('should construct correct URL for recent APODs', async () => {
      const mockData = {
        success: true,
        data: [
          { date: '2024-01-15', title: 'APOD 1' },
          { date: '2024-01-14', title: 'APOD 2' },
        ],
      };

      mockAxiosInstance.get.mockResolvedValue({ data: mockData });

      const { getRecentApods } = await import('./api.js');
      
      await getRecentApods();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/apod/recent');
    });

    it('should handle errors when fetching recent APODs', async () => {
      const mockError = new Error('Service unavailable');
      mockAxiosInstance.get.mockRejectedValue(mockError);

      const { getRecentApods } = await import('./api.js');

      await expect(getRecentApods()).rejects.toThrow();
    });
  });

  describe('Error handling in API calls', () => {
    it('should handle server errors with response', async () => {
      const mockError = {
        response: {
          status: 400,
          data: {
            error: {
              message: 'Invalid date format',
            },
          },
        },
      };

      mockAxiosInstance.get.mockRejectedValue(mockError);

      const { getTodayApod } = await import('./api.js');

      await expect(getTodayApod()).rejects.toThrow();
    });

    it('should handle network errors without response', async () => {
      const mockError = {
        request: {},
        message: 'Network Error',
      };

      mockAxiosInstance.get.mockRejectedValue(mockError);

      const { getTodayApod } = await import('./api.js');

      await expect(getTodayApod()).rejects.toThrow();
    });
  });
});
