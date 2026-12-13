import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth.api';
import { AuthProvider } from '../context/AuthContext';
import { AuthPage } from '../pages/AuthPage';

vi.mock('../api/auth.api');

describe('AuthPage', () => {
  it('switches between login and register modes and submits login credentials', async () => {
    vi.mocked(authApi.loginUser).mockResolvedValue({
      user: { id: 'u1', name: 'Demo', email: 'user@karyakram.dev', role: 'USER' },
      token: 'jwt-token',
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /register/i }));
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^login$/i }));
    fireEvent.click(screen.getByRole('button', { name: /fill attendee/i }));

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(authApi.loginUser).toHaveBeenCalledWith({
        email: 'user@karyakram.dev',
        password: 'User@123',
      });
    });
  });
});
