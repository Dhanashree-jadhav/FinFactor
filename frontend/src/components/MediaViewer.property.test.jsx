import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as fc from 'fast-check';
import MediaViewer from './MediaViewer';

/**
 * Feature: nasa-apod-explorer, Property 3: Media type conditional rendering
 * Validates: Requirements 1.3
 * 
 * For any APOD data where media_type is 'video', the UI component should render 
 * a video player element instead of an image element.
 */
describe('MediaViewer - Property 3: Media type conditional rendering', () => {
  it('should render video player for video media type and image for image media type', () => {
    // Generator for APOD data with different media types
    const apodDataArbitrary = fc.record({
      title: fc.string({ minLength: 1, maxLength: 100 }),
      url: fc.webUrl(),
      date: fc.date({ min: new Date('1995-06-16'), max: new Date() })
        .map(d => d.toISOString().split('T')[0]),
      media_type: fc.constantFrom('image', 'video'),
      explanation: fc.string({ minLength: 10, maxLength: 500 }),
    });

    fc.assert(
      fc.property(apodDataArbitrary, (apod) => {
        const { container } = render(<MediaViewer apod={apod} />);
        
        if (apod.media_type === 'video') {
          // Should render iframe for video
          const iframe = container.querySelector('iframe');
          const img = container.querySelector('img');
          expect(iframe).not.toBeNull();
          expect(img).toBeNull();
        } else {
          // Should render img for image
          const img = container.querySelector('img');
          const iframe = container.querySelector('iframe');
          expect(img).not.toBeNull();
          expect(iframe).toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });
});
