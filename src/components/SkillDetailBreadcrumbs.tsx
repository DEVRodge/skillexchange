import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

type Props = {
  /** 分类展示名，如「编程开发」 */
  categoryLabel: string;
  /** 当前技能标题（最后一级） */
  skillTitle: string;
};

/**
 * 技能详情页统一面包屑：所有技能 > 分类 > 标题
 */
export default function SkillDetailBreadcrumbs({ categoryLabel, skillTitle }: Props) {
  return (
    <nav
      className="flex items-center gap-2 text-on-surface-variant text-sm mb-6 flex-wrap"
      aria-label="面包屑"
    >
      <Link className="hover:text-primary transition-colors shrink-0" to="/">
        所有技能
      </Link>
      <ChevronRight className="w-4 h-4 shrink-0" aria-hidden />
      <span className="text-on-surface font-medium shrink-0">{categoryLabel}</span>
      <ChevronRight className="w-4 h-4 shrink-0" aria-hidden />
      <span className="text-on-surface-variant truncate min-w-0 max-w-[12rem] md:max-w-[min(100%,28rem)]">
        {skillTitle}
      </span>
    </nav>
  );
}
