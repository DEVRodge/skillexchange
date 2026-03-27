import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useInbox } from '../context/InboxContext';

export default function Messages() {
  const { isLoggedIn } = useAuth();
  const loc = useLocation();
  const { items, markRead, markAllRead, unreadCount } = useInbox();

  if (!isLoggedIn) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(loc.pathname)}`} replace />;
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="pt-28 px-6 max-w-2xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight mb-1">
              消息通知
            </h1>
            <p className="text-on-surface-variant text-sm">
              当其他用户评论您发布的技能时，会出现在此处。
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant/30 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container transition-colors shrink-0 self-start sm:self-auto"
            >
              <CheckCheck className="w-4 h-4" />
              全部标为已读
            </button>
          )}
        </header>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-outline-variant/40 bg-surface-container-low/40 py-16 px-6 text-center"
          >
            <Bell className="w-12 h-12 text-outline-variant mx-auto mb-4 opacity-70" />
            <p className="text-on-surface font-medium">暂无任何通知</p>
            <p className="text-on-surface-variant text-sm mt-2 max-w-sm mx-auto">
              去首页浏览技能，或等待他人在您的技能下留言。
            </p>
            <Link
              to="/"
              className="inline-block mt-8 text-primary font-bold hover:underline"
            >
              返回首页
            </Link>
          </motion.div>
        ) : (
          <ul className="space-y-3">
            {items.map((item, index) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <Link
                  to={`/skill/${item.skillId}#comment-${item.commentId}`}
                  onClick={() => {
                    if (!item.read) markRead(item.id);
                  }}
                  className={`block rounded-2xl border p-5 transition-colors ${
                    item.read
                      ? 'border-outline-variant/10 bg-surface-container-lowest/80'
                      : 'border-primary/25 bg-primary-container/10 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-1 h-2 w-2 rounded-full shrink-0 ${item.read ? 'bg-transparent' : 'bg-primary'}`}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-on-surface mb-1">
                        <span className="text-primary">{item.fromDisplayName}</span>
                        {item.preview.startsWith('回复了你') ? (
                          <>
                            <span className="font-normal text-on-surface-variant"> 在 </span>
                            <span className="text-on-surface">{item.skillTitle}</span>
                            <span className="font-normal text-on-surface-variant"> 下回复了你</span>
                          </>
                        ) : (
                          <>
                            <span className="font-normal text-on-surface-variant"> 评论了 </span>
                            <span className="text-on-surface">{item.skillTitle}</span>
                          </>
                        )}
                      </p>
                      <p className="text-sm text-on-surface-variant line-clamp-2">
                        {item.preview.startsWith('回复了你') ? item.preview : `「${item.preview}」`}
                      </p>
                      <p className="text-[11px] text-on-surface-variant/70 mt-3">
                        {new Date(item.createdAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
