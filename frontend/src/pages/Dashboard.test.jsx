import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';
import * as api from '../services/api';

// Mock the API service
vi.mock('../services/api', () => ({
  getTodayApod: vi.fn(),
}));

// Mock child components to simplify testing
vi.mock('../components/MediaViewer', () => ({
  default: ({ apod }) => <div data-testid="media-viewer">{apod?.title}</div>,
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

describe('Dashboard', () => {
  const mockApodData = {
    success: true,
    data: {
      date: '2024-01-15',
      title: 'Test APOD Title',
      explanation: 'This is a test explanation for the APOD.',
      url: 'https://example.com/image.jpg',
      media_type: 'image',
      copyright: 'Test Copyright',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch data on mount', async () => {
    api.getTodayApod.mockResolvedValue(mockApodData);

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(api.getTodayApod).toHaveBeenCalledOnce();
    });
  });

  it('should display loading state while fetching data', () => {
    api.getTodayApod.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    expect(screen.getByTestId('loading-spinner')).toBeTruthy();
  });

  it('should handle error state', async () => {
    const errorMessage = 'Failed to load APOD';
    api.getTodayApod.mockRejectedValue(new Error(errorMessage));

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
      expect(screen.getByText(errorMessage)).toBeTruthy();
    });
  });
});
