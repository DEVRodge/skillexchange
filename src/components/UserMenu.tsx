import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, ChevronDown, LayoutGrid, LogOut, PlusCircle, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useInbox } from '../context/InboxContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useDisplayName } from '../hooks/useDisplayName';

export default function UserMenu() {
  const { userLabel, logout } = useAuth();
  const { profile } = useUserProfile();
  const { unreadCount } = useInbox();
  const displayName = useDisplayName();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const initial = displayName.slice(0, 1).toUpperCase() || 'U';

  useEffect(() => {
    function handlePointer(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/');
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-xl pl-1 pr-2 py-1.5 hover:bg-surface-container transition-colors border border-outline-variant/15 bg-surface-container-low/80"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-lg overflow-hidden bg-gradient-to-br from-primary to-primary-dim text-on-primary text-sm font-extrabold font-headline shadow-sm shrink-0">
          {profile.avatarDataUrl ? (
            <img src={profile.avatarDataUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            initial
          )}
        </span>
        <span className="hidden sm:block max-w-[8rem] truncate text-sm font-semibold text-on-surface text-left">
          {displayName}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-on-surface-variant shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-outline-variant/15 bg-surface-container-lowest shadow-xl py-2 z-[60] overflow-hidden"
            role="menu"
          >
            <div className="px-4 py-3 border-b border-outline-variant/10">
              <p className="text-[10px] font-bold uppercase tracking-wider text-outline mb-0.5">已登录</p>
              <p className="text-sm font-semibold text-on-surface truncate" title={displayName}>
                {displayName}
              </p>
              {userLabel && displayName !== userLabel && (
                <p className="text-[11px] text-on-surface-variant truncate mt-0.5" title={userLabel}>
                  {userLabel}
                </p>
              )}
            </div>

            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              <UserCircle className="w-4 h-4 text-primary" />
              个人中心
            </Link>

            <Link
              to="/messages"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="relative inline-flex">
                <Bell className="w-4 h-4 text-primary" />
                {unreadCount > 0 && (
                  <span className="absolute -right-2 -top-1 min-w-[1rem] h-4 px-1 rounded-full bg-red-500 text-[10px] font-extrabold text-white flex items-center justify-center leading-none">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </span>
              消息通知
            </Link>

            <Link
              to="/my-skills"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              <LayoutGrid className="w-4 h-4 text-primary" />
              我的技能
            </Link>
            <Link
              to="/share"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex md:hidden items-center gap-3 px-4 py-3 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-primary" />
              发布技能
            </Link>

            <div className="border-t border-outline-variant/10 my-1" />

            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
