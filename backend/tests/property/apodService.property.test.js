/**
 * Property-based tests for APOD Service
 * Feature: nasa-apod-explorer
 */

const fc = require('fast-check');
const axios = require('axios');
const apodService = require('../../services/apodService');

// Mock axios to avoid actual API calls during testing
jest.mock('axios');

describe('APOD Service Property Tests', () => {
  beforeEach(() => {
    // Clear cache before each test
    apodService._cache.clear();
    jest.clearAllMocks();
  });

  /**
   * Feature: nasa-apod-explorer, Property 1: Date-specific APOD retrieval
   * Validates: Requirements 1.1, 2.1
   * 
   * For any valid date in YYYY-MM-DD format, when the backend fetches APOD data 
   * for that date, the returned data's date field should match the requested date exactly.
   */
  test('Property 1: Date-specific APOD retrieval - returned date matches requested date', async () => {
    // Generator for valid dates in YYYY-MM-DD format
    // APOD service started on June 16, 1995
    const validDateArbitrary = fc.date({
      min: new Date('1995-06-16'),
      max: new Date()
    }).map(date => date.toISOString().split('T')[0]);

    await fc.assert(
      fc.asyncProperty(validDateArbitrary, async (requestedDate) => {
        // Mock NASA API response with the requested date
        const mockApodData = {
          date: requestedDate,
          title: 'Test APOD',
          explanation: 'Test explanation',
          url: 'https://example.com/image.jpg',
          media_type: 'image',
          service_version: 'v1'
        };

        axios.get.mockResolvedValue({ data: mockApodData });

        // Fetch APOD for the requested date
        const result = await apodService.fetchApodByDate(requestedDate);

        // The returned date should match the requested date exactly
        expect(result.date).toBe(requestedDate);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: nasa-apod-explorer, Property 12: API key inclusion
   * Validates: Requirements 6.5
   * 
   * For any request made from the backend to the NASA API, the request URL 
   * should include the API key as a query parameter.
   */
  test('Property 12: API key inclusion - all NASA API requests include API key', async () => {
    // Generator for optional dates (some requests with date, some without)
    const optionalDateArbitrary = fc.option(
      fc.date({
        min: new Date('1995-06-16'),
        max: new Date()
      }).map(date => date.toISOString().split('T')[0]),
      { nil: null }
    );

    await fc.assert(
      fc.asyncProperty(optionalDateArbitrary, async (date) => {
        // Mock NASA API response
        const mockApodData = {
          date: date || new Date().toISOString().split('T')[0],
          title: 'Test APOD',
          explanation: 'Test explanation',
          url: 'https://example.com/image.jpg',
          media_type: 'image',
          service_version: 'v1'
        };

        axios.get.mockResolvedValue({ data: mockApodData });

        // Call the NASA API (either with or without a date)
        if (date) {
          await apodService.fetchApodByDate(date);
        } else {
          await apodService.fetchTodayApod();
        }

        // Verify axios.get was called
        expect(axios.get).toHaveBeenCalled();

        // Get the call arguments
        const callArgs = axios.get.mock.calls[axios.get.mock.calls.length - 1];
        const params = callArgs[1]?.params;

        // The API key should be included in the params
        expect(params).toBeDefined();
        expect(params.api_key).toBeDefined();
        expect(params.api_key).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });
});
