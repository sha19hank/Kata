import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventFilters } from '../components/events/EventFilters';

describe('EventFilters', () => {
  it('supports preset category chips and custom category search', async () => {
    const onSearch = vi.fn().mockResolvedValue(undefined);
    const onReset = vi.fn().mockResolvedValue(undefined);

    render(<EventFilters onSearch={onSearch} onReset={onReset} />);

    fireEvent.click(screen.getByRole('button', { name: /^concert$/i }));
    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ category: 'concert' }));
    });

    const catInput = screen.getByLabelText(/category/i);
    fireEvent.change(catInput, { target: { value: 'robotics hackathon' } });
    fireEvent.click(screen.getByRole('button', { name: /search events/i }));

    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'robotics hackathon' }),
      );
    });
  });
});

