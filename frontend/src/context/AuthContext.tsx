import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loginUser, registerUser } from '../api/auth.api';
import { setTokenGetter } from '../api/client';
import { getMyProfile } from '../api/users.api';
import { AuthUser, UserActivityStats, UserProfile } from '../types/api';

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  stats: UserActivityStats | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  canAccessAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = 'karyakram_token';
const USER_KEY = 'karyakram_user';

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(() => loadStoredUser());
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserActivityStats | null>(null);

  setTokenGetter(() => token);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setProfile(null);
      setStats(null);
      return;
    }
    try {
      const data = await getMyProfile();
      setProfile(data.profile);
      setStats(data.stats);
      const nextUser: AuthUser = {
        id: data.profile.id,
        name: data.profile.name,
        email: data.profile.email,
        role: data.profile.role,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    } catch {
      // Keep existing user session if transient fetch fails
    }
  }, [token]);

  useEffect(() => {
    if (token && user) {
      void refreshProfile();
    }
  }, [token, refreshProfile]);

  const persistSession = useCallback((nextUser: AuthUser, nextToken: string) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginUser({ email, password });
      persistSession(result.user, result.token);
    },
    [persistSession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await registerUser({ name, email, password });
      persistSession(result.user, result.token);
    },
    [persistSession],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setProfile(null);
    setStats(null);
  }, []);

  const isAdmin = user?.role === 'ADMIN';
  const canAccessAdmin = isAdmin || (stats?.manageableOrganizationsCount ?? 0) > 0;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      stats,
      token,
      isAuthenticated: Boolean(token && user),
      isAdmin,
      canAccessAdmin,
      login,
      register,
      refreshProfile,
      logout,
    }),
    [user, profile, stats, token, isAdmin, canAccessAdmin, login, register, refreshProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
