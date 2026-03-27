/** 与发布页「选择分类」一致，用于首页筛选与列表数据 */
export const SKILL_CATEGORY_IDS = [
  'content',
  'office',
  'dev',
  'life',
  'finance',
  'other',
] as const;

export type SkillCategoryId = (typeof SKILL_CATEGORY_IDS)[number];

export const SKILL_CATEGORY_LABEL: Record<SkillCategoryId, string> = {
  content: '内容制作',
  office: '办公效率',
  dev: '编程开发',
  life: '生活娱乐',
  finance: '金融投资',
  other: '其他',
};

export const SKILL_CATEGORIES: { id: SkillCategoryId; label: string }[] = SKILL_CATEGORY_IDS.map(
  (id) => ({ id, label: SKILL_CATEGORY_LABEL[id] }),
);

export type SkillFilterId = 'all' | SkillCategoryId;

export const HOME_FILTER_TABS: { id: SkillFilterId; label: string }[] = [
  { id: 'all', label: '全部' },
  ...SKILL_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];
