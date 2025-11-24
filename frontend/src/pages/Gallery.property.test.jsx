import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import Gallery from './Gallery';
import * as api from '../services/api';

// Mock the API module
vi.mock('../services/api');

/**
 * Feature: nasa-apod-explorer, Property 5: Recent APOD count
 * Validates: Requirements 3.1
 * 
 * For any request to the /api/apod/recent endpoint, the response should contain exactly 10 APOD entries.
 */
describe('Gallery - Property 5: Recent APOD count', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should always display exactly 10 APOD entries when data is successfully fetched', async () => {
    // Generator for a single APOD entry
    const apodArbitrary = fc.record({
      title: fc.string({ minLength: 1, maxLength: 100 }),
      url: fc.webUrl(),
      date: fc.date({ min: new Date('1995-06-16'), max: new Date() })
        .map(d => d.toISOString().split('T')[0]),
      media_type: fc.constantFrom('image', 'video'),
      explanation: fc.string({ minLength: 10, maxLength: 500 }),
      copyright: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
    });

    // Generator for exactly 10 APOD entries with unique dates
    const tenApodsArbitrary = fc.array(apodArbitrary, { minLength: 10, maxLength: 10 })
      .map((apods, index) => {
        // Ensure unique dates by modifying each entry
        return apods.map((apod, i) => ({
          ...apod,
          date: `2024-01-${String(i + 1).padStart(2, '0')}`
        }));
      });

    await fc.assert(
      fc.asyncProperty(tenApodsArbitrary, async (apods) => {
        // Clear mocks before each property run
        vi.clearAllMocks();
        
        // Mock the API to return exactly 10 APODs
        vi.mocked(api.getRecentApods).mockResolvedValue({
          success: true,
          data: apods
        });

        const { container, unmount } = render(
          <BrowserRouter>
            <Gallery />
          </BrowserRouter>
        );

        // Wait for loading to complete
        await waitFor(() => {
          expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
        }, { timeout: 3000 });

        // Count the number of rendered APOD cards
        // ApodCard components are rendered in a grid, each with a unique key based on date
        const cards = container.querySelectorAll('[class*="cursor-pointer"]');
        
        // Verify exactly 10 cards are rendered
        expect(cards.length).toBe(10);
        
        // Verify the API was called
        expect(api.getRecentApods).toHaveBeenCalledTimes(1);
        
        // Clean up
        unmount();
      }),
      { numRuns: 100 }
    );
  }, 60000);
});
