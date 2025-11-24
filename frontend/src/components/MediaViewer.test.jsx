import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import MediaViewer from './MediaViewer';

describe('MediaViewer', () => {
  const mockImageApod = {
    title: 'Test Image',
    url: 'https://example.com/image.jpg',
    hdurl: 'https://example.com/image-hd.jpg',
    media_type: 'image',
  };

  const mockVideoApod = {
    title: 'Test Video',
    url: 'https://www.youtube.com/embed/test',
    media_type: 'video',
  };

  it('should render image for image media type', () => {
    const { container } = render(<MediaViewer apod={mockImageApod} />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.src).toBe(mockImageApod.hdurl);
    expect(img.alt).toBe(mockImageApod.title);
  });

  it('should render iframe for video media type', () => {
    const { container } = render(<MediaViewer apod={mockVideoApod} />);
    const iframe = container.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe.src).toBe(mockVideoApod.url);
    expect(iframe.title).toBe(mockVideoApod.title);
  });

  it('should use url when hdurl is not available', () => {
    const apodWithoutHd = { ...mockImageApod, hdurl: undefined };
    const { container } = render(<MediaViewer apod={apodWithoutHd} />);
    const img = container.querySelector('img');
    expect(img.src).toBe(mockImageApod.url);
  });

  it('should return null when apod is not provided', () => {
    const { container } = render(<MediaViewer apod={null} />);
    expect(container.firstChild).toBeNull();
  });
});
