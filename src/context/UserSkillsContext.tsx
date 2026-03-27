import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import type { SkillCategoryId } from '../constants/skillCategories';
import { createSkillVersion, normalizeSkill } from '../lib/skillVersionUtils';
import type { PublishedSkillStatus, SkillVersion, UserPublishedSkill } from '../types/userPublishedSkill';

const STORAGE_KEY = 'uuskills_published_skills_v1';

function loadFromStorage(): UserPublishedSkill[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeSkill(item));
  } catch {
    return [];
  }
}

function persist(list: UserPublishedSkill[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* quota */
  }
}

/** 新建技能（首版由 Context 写入 versions） */
export type AddSkillInput = {
  title: string;
  categoryId: SkillCategoryId;
  description: string;
  status: PublishedSkillStatus;
  /** 当前登录用户的 userLabel */
  ownerLabel: string;
  packageFileName: string | null;
  coverDataUrl: string | null;
  /** 首版语义化版本号，如 1.0.0 */
  initialVersion: string;
  /** 首版迭代说明 */
  initialReleaseNotes: string;
};

export type UpdateSkillPatch = Partial<
  Pick<UserPublishedSkill, 'title' | 'categoryId' | 'description' | 'status'>
> & {
  /** 无新版本时，仅更新当前最新迭代的封面 */
  latestCoverDataUrl?: string | null;
  /** 追加一条新版本（放在 versions[0]） */
  appendVersion?: Omit<SkillVersion, 'id'> & { id?: string };
};

export type UserSkillsContextValue = {
  skills: UserPublishedSkill[];
  getById: (id: string | undefined) => UserPublishedSkill | undefined;
  addSkill: (input: AddSkillInput) => UserPublishedSkill;
  updateSkill: (id: string, patch: UpdateSkillPatch) => void;
  deleteSkill: (id: string) => void;
  setStatus: (id: string, status: PublishedSkillStatus) => void;
};

const UserSkillsContext = createContext<UserSkillsContextValue | null>(null);

export function UserSkillsProvider({ children }: { children: ReactNode }) {
  const [skills, setSkills] = useState<UserPublishedSkill[]>(() => loadFromStorage());

  useEffect(() => {
    persist(skills);
  }, [skills]);

  const getById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return skills.find((s) => s.id === id);
    },
    [skills],
  );

  const addSkill = useCallback((input: AddSkillInput) => {
    const now = Date.now();
    const first = createSkillVersion({
      version: input.initialVersion.trim(),
      packageFileName: input.packageFileName,
      coverDataUrl: input.coverDataUrl,
      releaseNotes: input.initialReleaseNotes.trim(),
      createdAt: now,
    });
    const row: UserPublishedSkill = {
      title: input.title,
      categoryId: input.categoryId,
      description: input.description,
      status: input.status,
      ownerLabel: input.ownerLabel.trim(),
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sk-${now}`,
      createdAt: now,
      updatedAt: now,
      versions: [first],
    };
    setSkills((prev) => [row, ...prev]);
    return row;
  }, []);

  const updateSkill = useCallback((id: string, patch: UpdateSkillPatch) => {
    setSkills((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const { appendVersion, latestCoverDataUrl, title, categoryId, description, status } = patch;
        let versions = s.versions;
        if (appendVersion) {
          const nv = createSkillVersion({
            ...appendVersion,
            createdAt: appendVersion.createdAt ?? Date.now(),
          });
          versions = [nv, ...s.versions];
        } else if (latestCoverDataUrl !== undefined && versions[0]) {
          versions = versions.map((ver, i) =>
            i === 0 ? { ...ver, coverDataUrl: latestCoverDataUrl } : ver,
          );
        }
        return {
          ...s,
          ...(title !== undefined ? { title } : {}),
          ...(categoryId !== undefined ? { categoryId } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(status !== undefined ? { status } : {}),
          versions,
          updatedAt: Date.now(),
        };
      }),
    );
  }, []);

  const deleteSkill = useCallback((id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const setStatus = useCallback(
    (id: string, status: PublishedSkillStatus) => {
      updateSkill(id, { status });
    },
    [updateSkill],
  );

  const value = useMemo(
    () => ({
      skills,
      getById,
      addSkill,
      updateSkill,
      deleteSkill,
      setStatus,
    }),
    [skills, getById, addSkill, updateSkill, deleteSkill, setStatus],
  );

  return <UserSkillsContext.Provider value={value}>{children}</UserSkillsContext.Provider>;
}

export function useUserSkills(): UserSkillsContextValue {
  const ctx = useContext(UserSkillsContext);
  if (!ctx) {
    throw new Error('useUserSkills must be used within UserSkillsProvider');
  }
  return ctx;
}
