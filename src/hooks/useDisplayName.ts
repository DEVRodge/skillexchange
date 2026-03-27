import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserProfile } from '../context/UserProfileContext';

/** 优先昵称，否则登录展示名（邮箱/手机片段等） */
export function useDisplayName(): string {
  const { userLabel } = useAuth();
  const { profile } = useUserProfile();
  return useMemo(
    () => profile.nickname.trim() || userLabel.trim() || '用户',
    [profile.nickname, userLabel],
  );
}
