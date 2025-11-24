import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DatePicker from './DatePicker';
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

describe('DatePicker', () => {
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

  it('should render date input and submit button', () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    expect(screen.getByLabelText(/select a date/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /view/i })).toBeTruthy();
  });

  it('should not call API when date is empty', async () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /view/i });

    // Submit button should be disabled when no date is selected
    expect(submitButton.disabled).toBe(true);

    // API should not be called
    expect(api.getApodByDate).not.toHaveBeenCalled();
  });

  it('should validate future dates', async () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    // Enter future date
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    const futureDateString = futureDate.toISOString().split('T')[0];

    fireEvent.change(dateInput, { target: { value: futureDateString } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/cannot select a future date/i)).toBeTruthy();
    });

    expect(api.getApodByDate).not.toHaveBeenCalled();
  });

  it('should validate dates before APOD service start', async () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    // Enter date before APOD service start (June 16, 1995)
    fireEvent.change(dateInput, { target: { value: '1995-06-15' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/apod service started on june 16, 1995/i)).toBeTruthy();
    });

    expect(api.getApodByDate).not.toHaveBeenCalled();
  });

  it('should fetch APOD on valid date selection', async () => {
    api.getApodByDate.mockResolvedValue(mockApodData);

    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    // Enter valid date
    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(api.getApodByDate).toHaveBeenCalledWith('2024-01-15');
    });

    await waitFor(() => {
      expect(screen.getAllByText('Test APOD Title').length).toBeGreaterThan(0);
    });
  });

  it('should display loading state during fetch', async () => {
    api.getApodByDate.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('loading-spinner')).toBeTruthy();
    });
  });

  it('should handle error for invalid dates from API', async () => {
    const errorMessage = 'No APOD data available for the requested date';
    api.getApodByDate.mockRejectedValue(new Error(errorMessage));

    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
      expect(screen.getByText(errorMessage)).toBeTruthy();
    });
  });

  it('should clear API error when date input changes', async () => {
    const errorMessage = 'No APOD data available for the requested date';
    api.getApodByDate.mockRejectedValue(new Error(errorMessage));

    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    // Enter date and trigger error
    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
    });

    // Change date input - error should clear
    fireEvent.change(dateInput, { target: { value: '2024-01-16' } });

    await waitFor(() => {
      expect(screen.queryByTestId('error-message')).toBeNull();
    });
  });

  it('should disable submit button when no date is selected', () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /view/i });
    expect(submitButton.disabled).toBe(true);
  });

  it('should enable submit button when date is selected', () => {
    render(
      <BrowserRouter>
        <DatePicker />
      </BrowserRouter>
    );

    const dateInput = screen.getByLabelText(/select a date/i);
    const submitButton = screen.getByRole('button', { name: /view/i });

    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });

    expect(submitButton.disabled).toBe(false);
  });
});
