import type { SkillCategoryId } from '../constants/skillCategories';
import type { SkillVersion, UserPublishedSkill } from '../types/userPublishedSkill';

function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 新建一条版本记录（可传入已有 id） */
export function createSkillVersion(
  partial: Omit<SkillVersion, 'id'> & { id?: string },
): SkillVersion {
  return {
    id: partial.id ?? newId(),
    version: partial.version,
    packageFileName: partial.packageFileName,
    coverDataUrl: partial.coverDataUrl,
    releaseNotes: partial.releaseNotes,
    createdAt: partial.createdAt,
  };
}

/** 取最新一条迭代（versions[0]） */
export function getLatestVersion(skill: UserPublishedSkill): SkillVersion | undefined {
  return skill.versions[0];
}

/** 简单校验主版本号格式 x.y.z（与发布页必填一致） */
export function isValidSemverTriple(version: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(version.trim());
}

/** 建议下一补丁号：1.0.0 → 1.0.1；解析失败则返回 1.0.1 */
export function suggestNextPatchVersion(current: string): string {
  const m = current.trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return '1.0.1';
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = Number(m[3]);
  return `${major}.${minor}.${patch + 1}`;
}

/** 将旧数据结构转为带 versions 的结构 */
export function normalizeSkill(raw: unknown): UserPublishedSkill {
  const s = raw as Partial<UserPublishedSkill> & {
    packageFileName?: string | null;
    coverDataUrl?: string | null;
  };

  if (Array.isArray(s.versions) && s.versions.length > 0) {
    const sorted = [...s.versions].sort((a, b) => b.createdAt - a.createdAt);
    const ownerLabel =
      typeof s.ownerLabel === 'string'
        ? s.ownerLabel
        : legacyOwnerLabelFromStorage();
    return {
      id: s.id!,
      title: s.title ?? '',
      categoryId: (s.categoryId ?? 'other') as SkillCategoryId,
      description: s.description ?? '',
      status: s.status ?? 'published',
      ownerLabel,
      createdAt: s.createdAt ?? Date.now(),
      updatedAt: s.updatedAt ?? Date.now(),
      versions: sorted,
    };
  }

  const t = s.updatedAt ?? s.createdAt ?? Date.now();
  const c = s.createdAt ?? t;
  const legacyVersion: SkillVersion = {
    id: newId(),
    version: '1.0.0',
    packageFileName: s.packageFileName ?? null,
    coverDataUrl: s.coverDataUrl ?? null,
    releaseNotes: '初始版本（自旧数据迁移）',
    createdAt: c,
  };

  return {
    id: s.id ?? `migrated-${t}`,
    title: s.title ?? '未命名技能',
    categoryId: (s.categoryId ?? 'other') as SkillCategoryId,
    description: s.description ?? '',
    status: s.status ?? 'published',
    ownerLabel:
      typeof s.ownerLabel === 'string' ? s.ownerLabel : legacyOwnerLabelFromStorage(),
    createdAt: c,
    updatedAt: t,
    versions: [legacyVersion],
  };
}

function legacyOwnerLabelFromStorage(): string {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem('uuskills_session_display') ?? '';
  } catch {
    return '';
  }
}
