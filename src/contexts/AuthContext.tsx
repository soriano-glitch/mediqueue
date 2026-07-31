import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'staff';
  avatar?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Simulated credential store — swap for real API in production
const MOCK_USERS: Record<string, { password: string; user: AuthUser }> = {
  'admin@mabinirhu.gov.ph': {
    password: 'Admin@1234',
    user: { id: 'u1', name: 'Ma. Luisa Reyes', email: 'admin@mabinirhu.gov.ph', role: 'admin' },
  },
  'dr.santos@mabinirhu.gov.ph': {
    password: 'Doctor@1234',
    user: { id: 'u2', name: 'Dr. Maria Santos', email: 'dr.santos@mabinirhu.gov.ph', role: 'doctor' },
  },
  'staff@mabinirhu.gov.ph': {
    password: 'Staff@1234',
    user: { id: 'u3', name: 'Renato Bautista', email: 'staff@mabinirhu.gov.ph', role: 'staff' },
  },
};

const TOKEN_KEY = 'rhu_auth_token';
const USER_KEY = 'rhu_auth_user';

function loadSession(): AuthState {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
    const raw = sessionStorage.getItem(USER_KEY) ?? localStorage.getItem(USER_KEY);
    if (token && raw) {
      return { user: JSON.parse(raw), token, isAuthenticated: true };
    }
  } catch {
    // corrupted storage — clear it
    sessionStorage.clear();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  return { user: null, token: null, isAuthenticated: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(loadSession);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    // Simulate network latency
    await new Promise(r => setTimeout(r, 1100));

    const record = MOCK_USERS[email.toLowerCase()];
    if (!record || record.password !== password) {
      throw new Error('Invalid email or password. Please try again.');
    }

    const token = `rhu_tok_${Date.now()}`;
    const store = remember ? localStorage : sessionStorage;
    store.setItem(TOKEN_KEY, token);
    store.setItem(USER_KEY, JSON.stringify(record.user));

    setState({ user: record.user, token, isAuthenticated: true });
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setState({ user: null, token: null, isAuthenticated: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
