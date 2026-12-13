import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { LandingPage } from '../pages/LandingPage';

describe('LandingPage', () => {
  it('renders catchy hero copy, interactive persona tabs, and auth CTAs when logged out', () => {
    localStorage.clear();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /where every campus moment finds its crowd/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/campus & organization event platform/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /join free & explore events/i })).toHaveAttribute(
      'href',
      '/auth?mode=register',
    );
    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/auth');

    // Interactive persona tab switching
    fireEvent.click(screen.getByRole('tab', { name: /clubs & societies/i }));
    expect(
      screen.getByText(/give your members one verified home with a custom org code/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /organizations & admins/i }));
    expect(
      screen.getByText(/create an organization once, and unlock your full admin console/i),
    ).toBeInTheDocument();
  });
});
