import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSkillComments } from '../context/SkillCommentsContext';
import type { SkillComment } from '../types/skillSocial';

type Props = {
  skillId: string;
  /** 用于通知标题快照 */
  skillTitle?: string;
};

function formatTime(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function CommentAvatar({ c }: { c: SkillComment }) {
  const src =
    c.authorAvatarDataUrl ??
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.authorUserLabel)}`;
  return (
    <img
      src={src}
      alt=""
      className="w-10 h-10 rounded-full object-cover bg-surface-container shrink-0"
      referrerPolicy="no-referrer"
    />
  );
}

function buildReplyIndex(all: SkillComment[]) {
  const repliesByParent = new Map<string, SkillComment[]>();
  for (const c of all) {
    if (!c.parentId) continue;
    if (!repliesByParent.has(c.parentId)) repliesByParent.set(c.parentId, []);
    repliesByParent.get(c.parentId)!.push(c);
  }
  for (const list of repliesByParent.values()) {
    list.sort((a, b) => a.createdAt - b.createdAt);
  }
  return repliesByParent;
}

type ThreadProps = {
  comment: SkillComment;
  depth: number;
  repliesByParent: Map<string, SkillComment[]>;
  isLoggedIn: boolean;
  onReply: (c: SkillComment) => void;
};

function CommentThread({ comment: c, depth, repliesByParent, isLoggedIn, onReply }: ThreadProps) {
  const replies = repliesByParent.get(c.id) ?? [];
  const nested = depth > 0;

  return (
    <li
      id={`comment-${c.id}`}
      className={`scroll-mt-28 ${nested ? 'mt-3' : ''}`}
    >
      <div
        className={`flex gap-4 p-4 rounded-2xl bg-surface-container-low/40 border border-outline-variant/5 transition-shadow ${
          nested ? 'ml-0 sm:ml-6 border-l-2 border-l-primary/25 rounded-l-none pl-4' : ''
        }`}
      >
        <CommentAvatar c={c} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2 mb-1">
            <span className="font-bold text-on-surface">{c.authorDisplayName}</span>
            <span className="text-xs text-on-surface-variant">{formatTime(c.createdAt)}</span>
          </div>
          <p className="text-on-surface-variant text-sm leading-relaxed whitespace-pre-wrap break-words">
            {c.body}
          </p>
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => onReply(c)}
              className="mt-2 text-xs font-bold text-primary hover:underline"
            >
              回复
            </button>
          )}
        </div>
      </div>
      {replies.length > 0 && (
        <ul className="space-y-1 mt-1 list-none pl-0">
          {replies.map((r) => (
            <CommentThread
              key={r.id}
              comment={r}
              depth={depth + 1}
              repliesByParent={repliesByParent}
              isLoggedIn={isLoggedIn}
              onReply={onReply}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function SkillCommentsSection({ skillId, skillTitle }: Props) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const { commentsBySkillId, addComment } = useSkillComments();
  const allForSkill = commentsBySkillId(skillId);
  const { roots, totalCount, repliesByParent } = useMemo(() => {
    const repliesByParentInner = buildReplyIndex(allForSkill);
    const rootsInner = allForSkill
      .filter((c) => c.parentId == null)
      .sort((a, b) => b.createdAt - a.createdAt);
    return {
      roots: rootsInner,
      totalCount: allForSkill.length,
      repliesByParent: repliesByParentInner,
    };
  }, [allForSkill]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<SkillComment | null>(null);

  const redirectTarget = `${location.pathname}${location.search}${location.hash}`;
  const loginHref = `/login?redirect=${encodeURIComponent(redirectTarget)}`;

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    if (!hash.startsWith('comment-')) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'rounded-2xl');
        window.setTimeout(() => {
          el.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'rounded-2xl');
        }, 2000);
      }
    }, 80);
    return () => window.clearTimeout(t);
  }, [location.hash, allForSkill.length]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = addComment(skillId, draft, skillTitle, replyingTo?.id ?? null);
    if (!res.ok) {
      setError(res.error ?? '发送失败');
      return;
    }
    setDraft('');
    setReplyingTo(null);
  }

  return (
    <section
      className="bg-surface-container-lowest rounded-[2rem] p-8 md:p-10 border border-outline-variant/10 shadow-sm"
      aria-labelledby="skill-comments-heading"
    >
      <h2 id="skill-comments-heading" className="text-2xl font-bold mb-6 flex items-center gap-3">
        <MessageCircle className="w-6 h-6 text-primary shrink-0" />
        大家在说
        <span className="text-on-surface-variant text-base font-semibold">
          （{totalCount} 条讨论）
        </span>
      </h2>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-500/10 text-red-700 text-sm px-4 py-3 border border-red-500/20"
        >
          {error}
        </div>
      )}

      {isLoggedIn ? (
        <form className="flex gap-4 mb-10" onSubmit={handleSubmit}>
          <div className="flex-1 space-y-3">
            {replyingTo && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-primary-container/15 border border-primary/20 px-4 py-3 text-sm">
                <p className="text-on-surface">
                  正在回复 <span className="font-bold text-primary">{replyingTo.authorDisplayName}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="shrink-0 p-1 rounded-lg text-on-surface-variant hover:bg-surface-container"
                  aria-label="取消回复"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <textarea
              className="w-full bg-surface-container-low border-none rounded-2xl p-4 focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/50 resize-none"
              placeholder={replyingTo ? `回复 ${replyingTo.authorDisplayName}…` : '写下你的想法...'}
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={2000}
            />
            <div className="flex justify-end items-center gap-3">
              <span className="text-xs text-on-surface-variant">{draft.length}/2000</span>
              <button
                type="submit"
                className="px-8 py-2.5 bg-gradient-to-br from-primary to-primary-dim text-white rounded-xl font-bold hover:scale-[1.02] transition-transform"
              >
                {replyingTo ? '发表回复' : '发表评论'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-10 rounded-2xl border border-dashed border-outline-variant/30 bg-surface-container-low/50 p-6 text-center">
          <p className="text-on-surface-variant text-sm mb-3">登录后即可发表评论或回复。</p>
          <Link
            to={loginHref}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm hover:opacity-95"
          >
            去登录
          </Link>
        </div>
      )}

      {roots.length === 0 ? (
        <p className="text-center text-on-surface-variant py-8">暂无评论，来做第一个吧。</p>
      ) : (
        <ul className="space-y-6 list-none pl-0">
          {roots.map((c) => (
            <CommentThread
              key={c.id}
              comment={c}
              depth={0}
              repliesByParent={repliesByParent}
              isLoggedIn={isLoggedIn}
              onReply={setReplyingTo}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
