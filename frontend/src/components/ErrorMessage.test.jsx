import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorMessage from './ErrorMessage';

describe('ErrorMessage', () => {
  it('should display error message', () => {
    const message = 'Something went wrong';
    render(<ErrorMessage message={message} />);
    expect(screen.getByText(message)).toBeTruthy();
  });

  it('should display retry button when onRetry is provided', () => {
    const onRetry = vi.fn();
    render(<ErrorMessage message="Error" onRetry={onRetry} />);
    const retryButton = screen.getByText('Try Again');
    expect(retryButton).toBeTruthy();
  });

  it('should call onRetry when retry button is clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorMessage message="Error" onRetry={onRetry} />);
    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('should not display retry button when onRetry is not provided', () => {
    render(<ErrorMessage message="Error" />);
    const retryButton = screen.queryByText('Try Again');
    expect(retryButton).toBeNull();
  });
});
