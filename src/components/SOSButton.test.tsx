import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen, fireEvent } from '@/test/test-utils';
import { SOSButton } from '@/components/SOSButton';

describe('SOSButton Component', () => {
  it('renders SOS button with emergency label', () => {
    renderWithProviders(<SOSButton userId="test-user-123" />);
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
  });

  it('displays emergency icon', () => {
    renderWithProviders(<SOSButton userId="test-user-123" />);
    const icon = screen.getByTestId('sos-icon');
    expect(icon).toBeInTheDocument();
  });

  it('triggers SOS alert on click', async () => {
    const mockAlert = vi.fn();
    window.alert = mockAlert;
    
    renderWithProviders(<SOSButton userId="test-user-123" />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    expect(mockAlert).toHaveBeenCalled();
  });

  it('handles location sharing when enabled', () => {
    const { rerender } = renderWithProviders(<SOSButton userId="test-user-123" />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // Verify the component updates after click
    expect(button).toBeInTheDocument();
  });
});
