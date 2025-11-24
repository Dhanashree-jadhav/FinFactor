import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ApodCard from './ApodCard';

describe('ApodCard', () => {
  const mockApod = {
    title: 'Test APOD',
    date: '2024-01-15',
    url: 'https://example.com/image.jpg',
    media_type: 'image',
  };

  it('should render APOD data', () => {
    render(<ApodCard apod={mockApod} onClick={() => {}} />);
    expect(screen.getByText('Test APOD')).toBeTruthy();
    expect(screen.getByText('2024-01-15')).toBeTruthy();
  });

  it('should render image for image media type', () => {
    const { container } = render(<ApodCard apod={mockApod} onClick={() => {}} />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.src).toBe(mockApod.url);
  });

  it('should render video icon for video media type', () => {
    const videoApod = { ...mockApod, media_type: 'video' };
    const { container } = render(<ApodCard apod={videoApod} onClick={() => {}} />);
    const videoIcon = container.querySelector('svg');
    expect(videoIcon).not.toBeNull();
  });

  it('should call onClick when card is clicked', () => {
    const onClick = vi.fn();
    const { container } = render(<ApodCard apod={mockApod} onClick={onClick} />);
    const card = container.firstChild;
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
