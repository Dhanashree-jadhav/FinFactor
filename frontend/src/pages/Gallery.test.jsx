import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Gallery from './Gallery';
import * as api from '../services/api';

// Mock the API service
vi.mock('../services/api', () => ({
  getRecentApods: vi.fn(),
}));

// Mock child components to simplify testing
vi.mock('../components/ApodCard', () => ({
  default: ({ apod, onClick }) => (
    <div 
      data-testid={`apod-card-${apod.date}`}
      onClick={onClick}
      className="cursor-pointer"
    >
      <span>{apod.title}</span>
      <span>{apod.date}</span>
    </div>
  ),
}));

vi.mock('../components/LoadingSpinner', () => ({
  default: () => <div data-testid="loading-spinner">Loading...</div>,
}));

vi.mock('../components/ErrorMessage', () => ({
  default: ({ message, onRetry }) => (
    <div data-testid="error-message">
      <span>{message}</span>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Gallery', () => {
  const mockRecentApods = {
    success: true,
    data: [
      {
        date: '2024-01-10',
        title: 'APOD 10',
        url: 'https://example.com/image10.jpg',
        media_type: 'image',
        explanation: 'Test explanation 10',
      },
      {
        date: '2024-01-09',
        title: 'APOD 9',
        url: 'https://example.com/image9.jpg',
        media_type: 'image',
        explanation: 'Test explanation 9',
      },
      {
        date: '2024-01-08',
        title: 'APOD 8',
        url: 'https://example.com/image8.jpg',
        media_type: 'video',
        explanation: 'Test explanation 8',
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch recent APODs on mount', async () => {
    api.getRecentApods.mockResolvedValue(mockRecentApods);

    render(
      <BrowserRouter>
        <Gallery />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(api.getRecentApods).toHaveBeenCalledOnce();
    });
  });

  it('should render ApodCard components in grid layout', async () => {
    api.getRecentApods.mockResolvedValue(mockRecentApods);

    render(
      <BrowserRouter>
        <Gallery />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('apod-card-2024-01-10')).toBeTruthy();
      expect(screen.getByTestId('apod-card-2024-01-09')).toBeTruthy();
      expect(screen.getByTestId('apod-card-2024-01-08')).toBeTruthy();
    });

    // Verify all cards are rendered
    expect(screen.getByText('APOD 10')).toBeTruthy();
    expect(screen.getByText('APOD 9')).toBeTruthy();
    expect(screen.getByText('APOD 8')).toBeTruthy();
  });

  it('should navigate to Detail page on card click', async () => {
    api.getRecentApods.mockResolvedValue(mockRecentApods);

    render(
      <BrowserRouter>
        <Gallery />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('apod-card-2024-01-10')).toBeTruthy();
    });

    // Click on the first card
    const card = screen.getByTestId('apod-card-2024-01-10');
    fireEvent.click(card);

    // Verify navigation was called with correct parameters
    expect(mockNavigate).toHaveBeenCalledWith(
      '/detail/2024-01-10',
      expect.objectContaining({
        state: expect.objectContaining({
          apod: expect.objectContaining({
            date: '2024-01-10',
            title: 'APOD 10',
          }),
        }),
      })
    );
  });

  it('should display loading state while fetching data', () => {
    api.getRecentApods.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <BrowserRouter>
        <Gallery />
      </BrowserRouter>
    );

    expect(screen.getByTestId('loading-spinner')).toBeTruthy();
  });

  it('should handle error state', async () => {
    const errorMessage = 'Failed to load recent APODs';
    api.getRecentApods.mockRejectedValue(new Error(errorMessage));

    render(
      <BrowserRouter>
        <Gallery />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
      expect(screen.getByText(errorMessage)).toBeTruthy();
    });
  });
});
