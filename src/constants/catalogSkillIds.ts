/**
 * 首页广场「目录」模拟卡片 id：与 `Home.tsx` 中 SKILLS（SKILLS_CORE + SKILLS_EXTRA）条数一致。
 * 增删 `CATALOG_EXTRA_TITLES` 或 `SKILLS_CORE` 后请同步更新此值。
 */
export const CATALOG_SKILL_ID_MAX = 37;

/** 是否为首页目录卡对应的数字 id（字符串 "1" … "37"） */
export function isCatalogSkillId(id: string | undefined): boolean {
  if (!id) return false;
  const t = id.trim();
  const n = Number(t);
  if (!Number.isFinite(n) || !Number.isInteger(n)) return false;
  if (n < 1 || n > CATALOG_SKILL_ID_MAX) return false;
  return String(n) === t;
}
