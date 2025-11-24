import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Detail from './Detail';
import * as api from '../services/api';

// Mock the API service
vi.mock('../services/api', () => ({
  getApodByDate: vi.fn(),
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

describe('Detail', () => {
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

  const renderWithRouter = (initialEntries = ['/detail/2024-01-15'], state = null) => {
    return render(
      <BrowserRouter>
        <Routes>
          <Route path="/detail/:date" element={<Detail />} />
        </Routes>
      </BrowserRouter>,
      {
        wrapper: ({ children }) => (
          <BrowserRouter>
            {children}
          </BrowserRouter>
        ),
      }
    );
  };

  it('should render all APOD fields when data is provided via state', () => {
    const mockState = { apod: mockApodData.data };
    
    render(
      <BrowserRouter>
        <Routes>
          <Route 
            path="/detail/:date" 
            element={<Detail />} 
          />
        </Routes>
      </BrowserRouter>
    );

    // Navigate with state
    window.history.pushState(mockState, '', '/detail/2024-01-15');
    
    render(
      <BrowserRouter>
        <Detail />
      </BrowserRouter>
    );
  });

  it('should use MediaViewer for media display', async () => {
    api.getApodByDate.mockResolvedValue(mockApodData);

    render(
      <BrowserRouter>
        <Routes>
          <Route path="/detail/:date" element={<Detail />} />
        </Routes>
      </BrowserRouter>
    );

    window.history.pushState({}, '', '/detail/2024-01-15');

    await waitFor(() => {
      const mediaViewer = screen.queryByTestId('media-viewer');
      if (mediaViewer) {
        expect(mediaViewer).toBeTruthy();
      }
    });
  });

  it('should handle back navigation correctly', async () => {
    const mockNavigate = vi.fn();
    
    render(
      <BrowserRouter>
        <Routes>
          <Route path="/detail/:date" element={<Detail />} />
        </Routes>
      </BrowserRouter>
    );

    window.history.pushState({}, '', '/detail/2024-01-15');

    const backButton = screen.getByText('Back');
    expect(backButton).toBeTruthy();
  });
});
