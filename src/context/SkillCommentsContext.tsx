import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import { useInbox } from './InboxContext';
import { useUserProfile } from './UserProfileContext';
import { useUserSkills } from './UserSkillsContext';
import type { SkillComment } from '../types/skillSocial';

const STORAGE_KEY = 'uuskills_skill_comments_v1';
const MAX_BODY = 2000;
const PREVIEW_LEN = 80;

function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `cm-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadFromStorage(): SkillComment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidComment)
      .map((c) => ({
        ...c,
        parentId: c.parentId == null || c.parentId === '' ? null : c.parentId,
      }));
  } catch {
    return [];
  }
}

function isValidComment(x: unknown): x is SkillComment {
  if (!x || typeof x !== 'object') return false;
  const o = x as SkillComment & { parentId?: unknown };
  const parentOk = o.parentId == null || (typeof o.parentId === 'string' && o.parentId !== '');
  return (
    typeof o.id === 'string' &&
    typeof o.skillTargetId === 'string' &&
    parentOk &&
    typeof o.body === 'string' &&
    typeof o.createdAt === 'number' &&
    typeof o.authorUserLabel === 'string' &&
    typeof o.authorDisplayName === 'string' &&
    (o.authorAvatarDataUrl === null || typeof o.authorAvatarDataUrl === 'string')
  );
}

function persist(list: SkillComment[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* quota */
  }
}

export type SkillCommentsContextValue = {
  /** 全量列表，供列表页等依赖评论条数刷新 */
  allComments: SkillComment[];
  commentsBySkillId: (skillId: string) => SkillComment[];
  commentCount: (skillId: string) => number;
  addComment: (
    skillId: string,
    body: string,
    skillTitle?: string,
    parentId?: string | null,
  ) => { ok: boolean; error?: string };
};

const SkillCommentsContext = createContext<SkillCommentsContextValue | null>(null);

export function SkillCommentsProvider({ children }: { children: ReactNode }) {
  const [comments, setComments] = useState<SkillComment[]>(() => loadFromStorage());
  const { userLabel } = useAuth();
  const { profile } = useUserProfile();
  const { getById } = useUserSkills();
  const { appendInboxItem } = useInbox();

  useEffect(() => {
    persist(comments);
  }, [comments]);

  const commentsBySkillId = useCallback(
    (skillId: string) => comments.filter((c) => c.skillTargetId === skillId),
    [comments],
  );

  const commentCount = useCallback(
    (skillId: string) => comments.filter((c) => c.skillTargetId === skillId).length,
    [comments],
  );

  const addComment = useCallback(
    (skillId: string, body: string, skillTitle?: string, parentId?: string | null) => {
      const trimmed = body.trim();
      const author = userLabel.trim();
      if (!author) {
        return { ok: false, error: '请先登录后再评论' };
      }
      if (!trimmed) {
        return { ok: false, error: '评论内容不能为空' };
      }
      if (trimmed.length > MAX_BODY) {
        return { ok: false, error: `评论请勿超过 ${MAX_BODY} 字` };
      }

      const pid = parentId?.trim() || null;
      let parent: SkillComment | undefined;
      if (pid) {
        parent = comments.find((c) => c.id === pid && c.skillTargetId === skillId);
        if (!parent) {
          return { ok: false, error: '要回复的评论已不存在' };
        }
      }

      const displayName =
        profile.nickname.trim() || author || '用户';
      const row: SkillComment = {
        id: newId(),
        skillTargetId: skillId,
        parentId: pid,
        body: trimmed,
        createdAt: Date.now(),
        authorUserLabel: author,
        authorDisplayName: displayName,
        authorAvatarDataUrl: profile.avatarDataUrl,
      };

      setComments((prev) => [...prev, row]);

      const skill = getById(skillId);
      const owner = skill?.ownerLabel?.trim() ?? '';
      const titleSnap = skillTitle?.trim() || skill?.title || '技能';

      const ownerGetsNewComment = Boolean(owner && author !== owner && skill);
      if (ownerGetsNewComment) {
        appendInboxItem({
          type: 'comment_on_skill',
          recipientLabel: owner,
          skillId,
          skillTitle: titleSnap,
          commentId: row.id,
          preview:
            trimmed.length > PREVIEW_LEN ? `${trimmed.slice(0, PREVIEW_LEN)}…` : trimmed,
          fromDisplayName: displayName,
          createdAt: row.createdAt,
        });
      }

      if (parent && parent.authorUserLabel.trim() !== author) {
        const pLabel = parent.authorUserLabel.trim();
        const skipParentDup = Boolean(owner && pLabel === owner && ownerGetsNewComment);
        if (!skipParentDup) {
          const replyPreview =
            trimmed.length > PREVIEW_LEN
              ? `回复了你：${trimmed.slice(0, PREVIEW_LEN - 4)}…`
              : `回复了你：${trimmed}`;
          appendInboxItem({
            type: 'comment_on_skill',
            recipientLabel: pLabel,
            skillId,
            skillTitle: titleSnap,
            commentId: row.id,
            preview: replyPreview,
            fromDisplayName: displayName,
            createdAt: row.createdAt,
          });
        }
      }

      return { ok: true };
    },
    [userLabel, profile.nickname, profile.avatarDataUrl, comments, getById, appendInboxItem],
  );

  const value = useMemo(
    () => ({
      allComments: comments,
      commentsBySkillId,
      commentCount,
      addComment,
    }),
    [comments, commentsBySkillId, commentCount, addComment],
  );

  return (
    <SkillCommentsContext.Provider value={value}>{children}</SkillCommentsContext.Provider>
  );
}

export function useSkillComments(): SkillCommentsContextValue {
  const ctx = useContext(SkillCommentsContext);
  if (!ctx) throw new Error('useSkillComments must be used within SkillCommentsProvider');
  return ctx;
}
