import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Camera, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUserProfile } from '../context/UserProfileContext';

const MAX_AVATAR_BYTES = 200 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('read failed'));
    r.readAsDataURL(file);
  });
}

export default function Profile() {
  const { isLoggedIn, userLabel } = useAuth();
  const { profile, updateProfile } = useUserProfile();
  const location = useLocation();

  const [nickname, setNickname] = useState(profile.nickname);
  const [bio, setBio] = useState(profile.bio);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatarDataUrl);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNickname(profile.nickname);
    setBio(profile.bio);
    setAvatarPreview(profile.avatarDataUrl);
  }, [profile.nickname, profile.bio, profile.avatarDataUrl]);

  if (!isLoggedIn) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  async function onAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_AVATAR_BYTES) {
      setError(`头像需小于 ${Math.floor(MAX_AVATAR_BYTES / 1024)}KB，以便保存在本地`);
      e.target.value = '';
      return;
    }
    try {
      const data = await readFileAsDataUrl(f);
      setAvatarPreview(data);
      setError(null);
    } catch {
      setError('头像读取失败，请换一张图片');
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    updateProfile({
      nickname: nickname.trim(),
      bio: bio.trim(),
      avatarDataUrl: avatarPreview,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  function clearAvatar() {
    setAvatarPreview(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="pt-28 px-6 max-w-2xl mx-auto">
        <header className="mb-10">
          <h1 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight mb-2">
            个人中心
          </h1>
          <p className="text-on-surface-variant">
            完善昵称、头像与个人介绍。数据仅保存在本机浏览器，不会上传服务器。
          </p>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] border border-outline-variant/10 bg-surface-container-lowest p-8 md:p-10 shadow-sm"
        >
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-500/10 text-red-700 text-sm px-4 py-3 border border-red-500/20"
            >
              {error}
            </div>
          )}

          <form className="space-y-8" onSubmit={handleSubmit}>
            <div className="flex flex-col sm:flex-row gap-8 sm:items-start">
              <div className="shrink-0 mx-auto sm:mx-0">
                <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-3 text-center sm:text-left">
                  头像
                </p>
                <div className="relative group w-28 h-28 rounded-3xl overflow-hidden bg-surface-container shadow-inner ring-2 ring-outline-variant/10">
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    onChange={onAvatarChange}
                  />
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/15 to-secondary-container/20 text-primary">
                      <User className="w-10 h-10 opacity-80" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-on-surface/0 group-hover:bg-on-surface/40 transition-colors pointer-events-none">
                    <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 drop-shadow-md" />
                  </div>
                </div>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={clearAvatar}
                    className="mt-2 w-full text-xs font-semibold text-on-surface-variant hover:text-primary"
                  >
                    移除头像
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-6 min-w-0">
                <div className="space-y-2">
                  <label className="block font-headline font-bold text-sm text-on-surface px-0.5">
                    昵称
                  </label>
                  <input
                    className="w-full bg-surface-container-low border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50"
                    placeholder="在社区中展示的名称"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    maxLength={32}
                  />
                  <p className="text-xs text-on-surface-variant/80">
                    未填写时将使用账号展示名：<span className="font-mono">{userLabel || '—'}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block font-headline font-bold text-sm text-on-surface px-0.5">
                    个人介绍
                  </label>
                  <textarea
                    className="w-full bg-surface-container-low border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 resize-none min-h-[120px]"
                    placeholder="一句话介绍你的领域、兴趣或作品……"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={500}
                  />
                  <p className="text-xs text-on-surface-variant/70 text-right">{bio.length}/500</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/"
                className="sm:order-first flex-1 py-3.5 text-center rounded-2xl font-bold border border-outline-variant/30 text-on-surface hover:bg-surface-container transition-colors"
              >
                返回首页
              </Link>
              <button
                type="submit"
                className="flex-1 py-4 rounded-2xl font-headline font-extrabold bg-gradient-to-br from-primary to-primary-dim text-on-primary shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                保存资料
              </button>
            </div>

            {saved && (
              <p className="text-center text-sm font-semibold text-secondary" role="status">
                已保存到本地
              </p>
            )}
          </form>
        </motion.div>
      </main>
    </div>
  );
}
