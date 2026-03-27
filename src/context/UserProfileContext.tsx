import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type UserProfile = {
  /** 展示用昵称，未填则使用登录账号展示名 */
  nickname: string;
  /** 头像（本地 Data URL，仅存于浏览器） */
  avatarDataUrl: string | null;
  /** 个人介绍 */
  bio: string;
};

const STORAGE_KEY = 'uuskills_user_profile_v1';

const EMPTY: UserProfile = {
  nickname: '',
  avatarDataUrl: null,
  bio: '',
};

function loadFromStorage(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY };
    const p = JSON.parse(raw) as unknown;
    return normalize(p);
  } catch {
    return { ...EMPTY };
  }
}

function normalize(raw: unknown): UserProfile {
  const o = raw as Partial<UserProfile>;
  return {
    nickname: typeof o.nickname === 'string' ? o.nickname : '',
    avatarDataUrl: typeof o.avatarDataUrl === 'string' ? o.avatarDataUrl : null,
    bio: typeof o.bio === 'string' ? o.bio : '',
  };
}

function persist(profile: UserProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* quota */
  }
}

type UserProfileContextValue = {
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(() => loadFromStorage());

  useEffect(() => {
    persist(profile);
  }, [profile]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
    }),
    [profile, updateProfile],
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used within UserProfileProvider');
  return ctx;
}
