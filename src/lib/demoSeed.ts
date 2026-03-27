/**
 * 业务闭环演示数据：首次访问时写入 localStorage，便于无后端验证全流程。
 * 已写入后通过 uuskills_business_demo_applied_v1 标记，避免覆盖用户真实数据。
 */

import type { InboxItem, SkillComment } from '../types/skillSocial';
import type { UserPublishedSkill } from '../types/userPublishedSkill';

const SKILLS_KEY = 'uuskills_published_skills_v1';
const COMMENTS_KEY = 'uuskills_skill_comments_v1';
const INBOX_KEY = 'uuskills_inbox_v1';
const SESSION_LOGGED = 'uuskills_session_logged_in';
const SESSION_LABEL = 'uuskills_session_display';
const DEMO_FLAG = 'uuskills_business_demo_applied_v1';
const REMEMBER_KEY = 'uuskills_login_remember';
const REMEMBER_ACCOUNT = 'uuskills_login_account_last';

/** 与种子数据一致，便于手动在登录页复现 */
export const DEMO_USER_LABEL = 'demo@uuskills.dev';

const DEMO_PREVIEW_COMMENT_ID = 'demo-inbox-preview-comment-1';
const DEMO_PREVIEW_INBOX_ID = 'demo-inbox-preview-1';

/** 供消息中心 / 详情页预览排版的一条演示评论与通知（与 demo-skill-001 关联） */
function buildDemoPreviewMessage(createdAt: number): { comment: SkillComment; inbox: InboxItem } {
  const body =
    '这是一条演示评论，用于预览消息中心与详情页排版。真实环境下，其他用户评论您的技能后，您会在此收到类似通知。';
  const preview =
    body.length > 80 ? `${body.slice(0, 80)}…` : body;
  return {
    comment: {
      id: DEMO_PREVIEW_COMMENT_ID,
      skillTargetId: 'demo-skill-001',
      parentId: null,
      body,
      createdAt,
      authorUserLabel: 'preview@visitor.demo',
      authorDisplayName: '访客预览',
      authorAvatarDataUrl: null,
    },
    inbox: {
      id: DEMO_PREVIEW_INBOX_ID,
      type: 'comment_on_skill',
      recipientLabel: DEMO_USER_LABEL,
      skillId: 'demo-skill-001',
      skillTitle: '【演示】React 组件模式与性能优化',
      commentId: DEMO_PREVIEW_COMMENT_ID,
      preview,
      fromDisplayName: '访客预览',
      createdAt,
      read: false,
    },
  };
}

const now = Date.now();

/** 固定 id，便于详情页 / 编辑页联调 */
const DEMO_SKILLS: UserPublishedSkill[] = [
  {
    id: 'demo-skill-001',
    title: '【演示】React 组件模式与性能优化',
    categoryId: 'dev',
    description:
      '演示数据：涵盖组合式组件、memo、懒加载等。接入后端后 skills 包可真实下载。',
    status: 'published',
    ownerLabel: DEMO_USER_LABEL,
    createdAt: now - 86400000 * 5,
    updatedAt: now - 86400000,
    versions: [
      {
        id: 'demo-ver-001-12',
        version: '1.2.0',
        packageFileName: 'react-patterns-demo-v1.2.zip',
        coverDataUrl: null,
        releaseNotes: '新增性能章节与懒加载示例；修复若干包内路径。',
        createdAt: now - 86400000,
      },
      {
        id: 'demo-ver-001-10',
        version: '1.0.0',
        packageFileName: 'react-patterns-demo.zip',
        coverDataUrl: null,
        releaseNotes: '初始演示版本，含组合式组件与 memo 基础。',
        createdAt: now - 86400000 * 5,
      },
    ],
  },
  {
    id: 'demo-skill-002',
    title: '【演示】短视频分镜与脚本模板',
    categoryId: 'content',
    description: '演示数据：含分镜表、口播稿骨架，适合内容制作入门。',
    status: 'published',
    ownerLabel: DEMO_USER_LABEL,
    createdAt: now - 86400000 * 4,
    updatedAt: now - 86400000 * 2,
    versions: [
      {
        id: 'demo-ver-002-10',
        version: '1.0.0',
        packageFileName: 'video-storyboard-starter.zip',
        coverDataUrl: null,
        releaseNotes: '首版模板合集。',
        createdAt: now - 86400000 * 2,
      },
    ],
  },
  {
    id: 'demo-skill-003',
    title: '【演示】Notion 工作区模板（已下架）',
    categoryId: 'office',
    description: '此条为「已下架」状态：首页不展示，仍可在我的技能中上架。',
    status: 'offline',
    ownerLabel: DEMO_USER_LABEL,
    createdAt: now - 86400000 * 6,
    updatedAt: now - 3600000,
    versions: [
      {
        id: 'demo-ver-003-10',
        version: '1.0.0',
        packageFileName: 'notion-workspace-kit.zip',
        coverDataUrl: null,
        releaseNotes: '工作区模板。',
        createdAt: now - 3600000,
      },
    ],
  },
  {
    id: 'demo-skill-004',
    title: '【演示】手冲咖啡入门笔记',
    categoryId: 'life',
    description: '生活娱乐分类演示，可与筛选 Tab 联动查看。',
    status: 'published',
    ownerLabel: DEMO_USER_LABEL,
    createdAt: now - 86400000 * 2,
    updatedAt: now - 7200000,
    versions: [
      {
        id: 'demo-ver-004-10',
        version: '1.0.0',
        packageFileName: 'coffee-brew-notes.zip',
        coverDataUrl: null,
        releaseNotes: '首版笔记包。',
        createdAt: now - 7200000,
      },
    ],
  },
  {
    id: 'demo-skill-005',
    title: '【演示】指数基金定投入门（金融）',
    categoryId: 'finance',
    description: '金融投资分类；下架/删除/编辑流程与「我的技能」列表一致。',
    status: 'offline',
    ownerLabel: DEMO_USER_LABEL,
    createdAt: now - 86400000,
    updatedAt: now - 1800000,
    versions: [
      {
        id: 'demo-ver-005-10',
        version: '1.0.0',
        packageFileName: 'index-fund-intro.zip',
        coverDataUrl: null,
        releaseNotes: '入门篇。',
        createdAt: now - 1800000,
      },
    ],
  },
];

/**
 * 首次跑过演示种子后，若为演示账号且收件箱尚无预览条，则补写一条（刷新后即可见）。
 */
export function ensureDemoInboxPreview(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (localStorage.getItem(DEMO_FLAG) !== '1') return;

    const session = localStorage.getItem(SESSION_LABEL) ?? '';
    if (session !== DEMO_USER_LABEL) return;

    const rawInbox = localStorage.getItem(INBOX_KEY);
    const inbox: InboxItem[] = rawInbox ? (JSON.parse(rawInbox) as InboxItem[]) : [];
    if (!Array.isArray(inbox) || inbox.some((i) => i.id === DEMO_PREVIEW_INBOX_ID)) return;

    const rawSkills = localStorage.getItem(SKILLS_KEY);
    const skills = rawSkills ? (JSON.parse(rawSkills) as unknown[]) : [];
    if (!Array.isArray(skills) || !skills.some((s) => typeof s === 'object' && s && (s as { id?: string }).id === 'demo-skill-001')) {
      return;
    }

    const ts = Date.now() - 45 * 60 * 1000;
    const { comment: demoComment, inbox: demoInbox } = buildDemoPreviewMessage(ts);

    const rawComments = localStorage.getItem(COMMENTS_KEY);
    const comments: SkillComment[] = rawComments ? (JSON.parse(rawComments) as SkillComment[]) : [];
    const nextComments = Array.isArray(comments) && comments.some((c) => c.id === DEMO_PREVIEW_COMMENT_ID)
      ? comments
      : [demoComment, ...comments];

    localStorage.setItem(COMMENTS_KEY, JSON.stringify(nextComments));
    localStorage.setItem(INBOX_KEY, JSON.stringify([demoInbox, ...inbox]));
  } catch {
    /* ignore */
  }
}

function skillsListEmpty(): boolean {
  try {
    const raw = localStorage.getItem(SKILLS_KEY);
    if (!raw) return true;
    const p = JSON.parse(raw) as unknown;
    return !Array.isArray(p) || p.length === 0;
  } catch {
    return true;
  }
}

/**
 * 首次访问时注入演示数据，便于无后端验证闭环。
 * - 已有技能列表时不覆盖（仅补打标记，避免反复尝试写入）
 * - 仅在「当前未登录」时写入演示账号与「记住我」，避免冲掉用户会话
 */
export function applyBusinessDemoSeed(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (localStorage.getItem(DEMO_FLAG) === '1') return;

    if (!skillsListEmpty()) {
      localStorage.setItem(DEMO_FLAG, '1');
      return;
    }

    const alreadyLoggedIn = localStorage.getItem(SESSION_LOGGED) === 'true';

    localStorage.setItem(SKILLS_KEY, JSON.stringify(DEMO_SKILLS));

    const previewTs = now - 45 * 60 * 1000;
    const { comment: seedComment, inbox: seedInbox } = buildDemoPreviewMessage(previewTs);
    localStorage.setItem(COMMENTS_KEY, JSON.stringify([seedComment]));
    localStorage.setItem(INBOX_KEY, JSON.stringify([seedInbox]));

    if (!alreadyLoggedIn) {
      localStorage.setItem(SESSION_LOGGED, 'true');
      localStorage.setItem(SESSION_LABEL, DEMO_USER_LABEL);
      localStorage.setItem(REMEMBER_KEY, 'true');
      localStorage.setItem(REMEMBER_ACCOUNT, DEMO_USER_LABEL);
    }

    localStorage.setItem(DEMO_FLAG, '1');
  } catch {
    /* quota / 隐私模式 */
  }
}

/** 开发时可在控制台执行 __uuskillsResetDemo() 清空演示并刷新，重新走首次种子；任意环境可执行 __uuskillsSeedPreviewMessage 注入一条预览通知 */
export function registerDemoDevHelpers(): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    __uuskillsResetDemo?: () => void;
    __uuskillsApplyDemo?: () => void;
    __uuskillsSeedPreviewMessage?: () => void;
  };

  w.__uuskillsSeedPreviewMessage = () => {
    try {
      const label = localStorage.getItem(SESSION_LABEL)?.trim() || DEMO_USER_LABEL;
      const ts = Date.now() - 30 * 60 * 1000;
      const body =
        '【手动注入】预览消息中心排版用的示例。删除后可自行用双账号互评验证完整闭环。';
      const preview = body.length > 80 ? `${body.slice(0, 80)}…` : body;
      const cid = `preview-msg-${ts}`;
      const iid = `preview-inbox-${ts}`;
      const comment: SkillComment = {
        id: cid,
        skillTargetId: 'demo-skill-001',
        parentId: null,
        body,
        createdAt: ts,
        authorUserLabel: 'visitor@preview',
        authorDisplayName: '排版预览',
        authorAvatarDataUrl: null,
      };
      const item: InboxItem = {
        id: iid,
        type: 'comment_on_skill',
        recipientLabel: label,
        skillId: 'demo-skill-001',
        skillTitle: '【演示】React 组件模式与性能优化',
        commentId: cid,
        preview,
        fromDisplayName: '排版预览',
        createdAt: ts,
        read: false,
      };
      const rawC = localStorage.getItem(COMMENTS_KEY);
      const rawI = localStorage.getItem(INBOX_KEY);
      const comments: SkillComment[] = rawC ? JSON.parse(rawC) : [];
      const items: InboxItem[] = rawI ? JSON.parse(rawI) : [];
      localStorage.setItem(COMMENTS_KEY, JSON.stringify([comment, ...(Array.isArray(comments) ? comments : [])]));
      localStorage.setItem(INBOX_KEY, JSON.stringify([item, ...(Array.isArray(items) ? items : [])]));
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  if (!import.meta.env.DEV) return;

  w.__uuskillsResetDemo = () => {
    try {
      localStorage.removeItem(DEMO_FLAG);
      localStorage.removeItem(SKILLS_KEY);
      localStorage.removeItem(COMMENTS_KEY);
      localStorage.removeItem(INBOX_KEY);
      localStorage.removeItem(SESSION_LOGGED);
      localStorage.removeItem(SESSION_LABEL);
      localStorage.removeItem(REMEMBER_KEY);
      localStorage.removeItem(REMEMBER_ACCOUNT);
    } catch {
      /* ignore */
    }
    window.location.reload();
  };
  w.__uuskillsApplyDemo = () => {
    try {
      localStorage.removeItem(DEMO_FLAG);
      localStorage.removeItem(SKILLS_KEY);
      localStorage.removeItem(COMMENTS_KEY);
      localStorage.removeItem(INBOX_KEY);
      localStorage.removeItem(SESSION_LOGGED);
      localStorage.removeItem(SESSION_LABEL);
      localStorage.removeItem(REMEMBER_KEY);
      localStorage.removeItem(REMEMBER_ACCOUNT);
    } catch {
      /* ignore */
    }
    applyBusinessDemoSeed();
    window.location.reload();
  };
}
