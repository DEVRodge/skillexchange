import type { SkillCategoryId } from '../constants/skillCategories';

/** 用户已发布的 skills（前端持久化于 localStorage） */
export type PublishedSkillStatus = 'published' | 'offline';

/** 单次迭代 / 版本（新版本在前存储） */
export type SkillVersion = {
  id: string;
  /** 语义化版本号，如 1.0.0、1.1.0 */
  version: string;
  packageFileName: string | null;
  coverDataUrl: string | null;
  /** 本迭代说明 / 更新日志 */
  releaseNotes: string;
  createdAt: number;
};

export type UserPublishedSkill = {
  id: string;
  title: string;
  categoryId: SkillCategoryId;
  /** 列表与详情展示的当前介绍（面向浏览者） */
  description: string;
  status: PublishedSkillStatus;
  /** 发布者登录标识（与 Auth userLabel 一致），用于评论通知收件人 */
  ownerLabel: string;
  createdAt: number;
  updatedAt: number;
  /** 迭代记录，按时间倒序：[0] 为当前最新版本 */
  versions: SkillVersion[];
};
