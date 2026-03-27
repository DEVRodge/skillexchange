import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

const KEY_LOGGED = 'uuskills_session_logged_in';
const KEY_LABEL = 'uuskills_session_display';

type AuthContextValue = {
  isLoggedIn: boolean;
  /** 用于头像旁展示，一般为邮箱或手机号片段 */
  userLabel: string;
  login: (displayLabel: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStored(): { logged: boolean; label: string } {
  try {
    const logged = localStorage.getItem(KEY_LOGGED) === 'true';
    const label = localStorage.getItem(KEY_LABEL) ?? '';
    return { logged, label };
  } catch {
    return { logged: false, label: '' };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => readStored().logged);
  const [userLabel, setUserLabel] = useState(() => readStored().label);

  const login = useCallback((displayLabel: string) => {
    const label = displayLabel.trim() || '用户';
    try {
      localStorage.setItem(KEY_LOGGED, 'true');
      localStorage.setItem(KEY_LABEL, label);
    } catch {
      /* ignore */
    }
    setIsLoggedIn(true);
    setUserLabel(label);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(KEY_LOGGED);
      localStorage.removeItem(KEY_LABEL);
    } catch {
      /* ignore */
    }
    setIsLoggedIn(false);
    setUserLabel('');
  }, []);

  const value = useMemo(
    () => ({
      isLoggedIn,
      userLabel,
      login,
      logout,
    }),
    [isLoggedIn, userLabel, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
