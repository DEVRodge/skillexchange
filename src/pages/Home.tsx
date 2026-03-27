import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  Download,
  MessageCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  HOME_FILTER_TABS,
  SKILL_CATEGORY_LABEL,
  type SkillCategoryId,
  type SkillFilterId,
} from '../constants/skillCategories';
import { CATALOG_SKILL_ID_MAX } from '../constants/catalogSkillIds';
import { useUserSkills } from '../context/UserSkillsContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useSkillComments } from '../context/SkillCommentsContext';
import { getLatestVersion } from '../lib/skillVersionUtils';
import { useDisplayName } from '../hooks/useDisplayName';
import type { UserPublishedSkill } from '../types/userPublishedSkill';

const FALLBACK_IMG: Record<SkillCategoryId, string> = {
  content: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
  office: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
  dev: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
  life: 'https://images.unsplash.com/photo-1544787210-2827443cb69e?auto=format&fit=crop&w=800&q=80',
  finance: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
  other: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
};

function userSkillToCard(
  s: UserPublishedSkill,
  authorLabel: string,
  authorAvatarDataUrl: string | null,
  comments: number,
): SkillItem {
  const latest = getLatestVersion(s);
  const fallbackAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(authorLabel)}`;
  return {
    id: s.id,
    title: s.title,
    filterKey: s.categoryId,
    downloads: '—',
    comments,
    author: authorLabel,
    image: latest?.coverDataUrl ?? FALLBACK_IMG[s.categoryId],
    avatar: authorAvatarDataUrl ?? fallbackAvatar,
    tagColor: 'bg-primary-container/35 text-primary',
    versionLabel: latest?.version,
  };
}

type SkillItem = {
  id: string | number;
  title: string;
  filterKey: SkillCategoryId;
  downloads: string;
  comments: number;
  author: string;
  image: string;
  avatar: string;
  tagColor: string;
  /** 用户发布技能的最新版本号 */
  versionLabel?: string;
};

/** 每页 3×3 */
const PAGE_SIZE = 9;

const TAG_BY_CAT: Record<SkillCategoryId, string> = {
  dev: 'bg-tertiary-container text-on-tertiary-container',
  content: 'bg-surface-container text-on-surface-variant',
  office: 'bg-secondary-container text-on-secondary-container',
  life: 'bg-surface-container text-on-surface-variant',
  finance: 'bg-tertiary-container/80 text-on-tertiary-container',
  other: 'bg-surface-container text-on-surface-variant',
};

const CAT_ROTATION: SkillCategoryId[] = ['dev', 'content', 'office', 'life', 'finance', 'other'];

const CATALOG_AUTHORS = [
  'Alex Chen',
  'Lina Wang',
  'Zhang San',
  'David Wu',
  'Sarah Liu',
  'Mike He',
  '周琪',
  '陈默',
  '林一',
  '王可',
];

const DOWNLOADS_ROT = ['1.2k', '920', '3.4k', '520', '2.1k', '410', '780', '1.5k', '2.8k', '640'];

/** 额外广场模拟条目（与首 6 条风格一致，用于分页验证） */
const CATALOG_EXTRA_TITLES: string[] = [
  'TypeScript 类型体操与泛型实战',
  'Vue 3 组合式 API 与 Pinia',
  '短视频口播稿 10 分钟速成',
  'Obsidian 与卡片笔记工作流',
  'Excel 动态数组与数据建模',
  '精品手冲：研磨度与水温笔记',
  '基金定投与再平衡入门',
  '个人知识库命名规范（模板）',
  'Next.js App Router 路由与缓存',
  '剪映分镜与字幕批量处理',
  '飞书多维表格自动化',
  '居家健身：弹力带全身训练',
  '可转债打新注意事项',
  '浏览器书签与标签整理法',
  'Rust 所有权与错误处理入门',
  '播客剪辑与响度统一',
  'Slack / Discord 机器人入门',
  '精品红茶冲泡参数记录',
  '保险配置：重疾与医疗',
  '本地 Markdown 图床方案合集',
  'WebSocket 心跳与断线重连',
  '竖屏短视频封面设计规范',
  '会议纪要模板（含行动项）',
  '城市骑行路线与安全清单',
  '国债逆回购与货币基金',
  '命令行效率：zsh 与别名',
  '口播提词器与节奏标记',
  'Notion 数据库视图设计',
  '手账周计划排版灵感',
  'ETF 估值与再平衡示例',
  '开源协议选择与声明页',
];

const SKILLS_CORE: SkillItem[] = [
  {
    id: 1,
    title: '高效 React 组件模式实战',
    filterKey: 'dev',
    downloads: '1.2k',
    comments: 45,
    author: 'Alex Chen',
    image:
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    tagColor: TAG_BY_CAT.dev,
  },
  {
    id: 2,
    title: '短视频脚本与分镜基础',
    filterKey: 'content',
    downloads: '920',
    comments: 31,
    author: 'Lina Wang',
    image:
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lina',
    tagColor: TAG_BY_CAT.content,
  },
  {
    id: 3,
    title: 'Notion 个人知识体系构建',
    filterKey: 'office',
    downloads: '3.4k',
    comments: 128,
    author: 'Zhang San',
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang',
    tagColor: TAG_BY_CAT.office,
  },
  {
    id: 4,
    title: '手冲咖啡：从零开始的精品入门',
    filterKey: 'life',
    downloads: '520',
    comments: 12,
    author: 'David Wu',
    image:
      'https://images.unsplash.com/photo-1544787210-2827443cb69e?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    tagColor: TAG_BY_CAT.life,
  },
  {
    id: 5,
    title: '指数基金与定投入门',
    filterKey: 'finance',
    downloads: '2.1k',
    comments: 88,
    author: 'Sarah Liu',
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    tagColor: TAG_BY_CAT.finance,
  },
  {
    id: 6,
    title: '个人效率工具组合（模板合集）',
    filterKey: 'other',
    downloads: '410',
    comments: 19,
    author: 'Mike He',
    image:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    tagColor: TAG_BY_CAT.other,
  },
];

const SKILLS_EXTRA: SkillItem[] = CATALOG_EXTRA_TITLES.map((title, i) => {
  const id = 7 + i;
  const cat = CAT_ROTATION[i % CAT_ROTATION.length];
  return {
    id,
    title,
    filterKey: cat,
    downloads: DOWNLOADS_ROT[i % DOWNLOADS_ROT.length],
    comments: 0,
    author: CATALOG_AUTHORS[i % CATALOG_AUTHORS.length],
    image: FALLBACK_IMG[cat],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=catalog-${id}`,
    tagColor: TAG_BY_CAT[cat],
  };
});

const SKILLS: SkillItem[] = [...SKILLS_CORE, ...SKILLS_EXTRA];

if (import.meta.env.DEV && SKILLS.length !== CATALOG_SKILL_ID_MAX) {
  console.warn(
    `[Home] SKILLS.length (${SKILLS.length}) 与 CATALOG_SKILL_ID_MAX (${CATALOG_SKILL_ID_MAX}) 不一致，请同步 constants/catalogSkillIds.ts`,
  );
}

function matchesSearch(skill: SkillItem, q: string): boolean {
  if (!q) return true;
  const n = q.trim().toLowerCase();
  if (!n) return true;
  return (
    skill.title.toLowerCase().includes(n) ||
    skill.author.toLowerCase().includes(n)
  );
}

export default function Home() {
  const [activeFilter, setActiveFilter] = useState<SkillFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const { skills: userSkills } = useUserSkills();
  const { profile } = useUserProfile();
  const displayName = useDisplayName();
  const { commentCount, allComments } = useSkillComments();

  const combinedSkills = useMemo(() => {
    const mine = userSkills
      .filter((s) => s.status === 'published')
      .map((s) =>
        userSkillToCard(s, displayName, profile.avatarDataUrl, commentCount(s.id)),
      );
    const catalog = SKILLS.map((sk) => ({
      ...sk,
      comments: commentCount(String(sk.id)),
    }));
    return [...mine, ...catalog];
  }, [userSkills, displayName, profile.avatarDataUrl, commentCount, allComments]);

  const filteredSkills = useMemo(() => {
    if (activeFilter === 'all') return combinedSkills;
    return combinedSkills.filter((s) => s.filterKey === activeFilter);
  }, [activeFilter, combinedSkills]);

  const searchFilteredSkills = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return filteredSkills;
    return filteredSkills.filter((s) => matchesSearch(s, q));
  }, [filteredSkills, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(searchFilteredSkills.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [activeFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  const paginatedSkills = useMemo(
    () => searchFilteredSkills.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [searchFilteredSkills, page],
  );

  const goToPage = useCallback(
    (next: number) => {
      const clamped = Math.max(1, Math.min(totalPages, next));
      setPage(clamped);
      requestAnimationFrame(() => {
        document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [totalPages],
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="pt-32 pb-20 md:pt-48 md:pb-32 flex flex-col items-center text-center px-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-headline font-extrabold text-5xl md:text-7xl mb-8 tracking-tight max-w-4xl text-on-surface"
        >
          发现并分享实用的技能
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-on-surface-variant text-xl mb-12 max-w-2xl font-body leading-relaxed"
        >
          uuskills 是一个专注于实用技能的中文社区。在这里发现好内容、分享真本事，让每一次交换都有收获。
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <a
            href="#skills"
            className="bg-gradient-to-br from-primary to-primary-dim text-on-primary px-10 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-all shadow-md inline-block text-center"
          >
            立即浏览
          </a>
          <Link
            to="/share"
            className="bg-secondary-container text-on-secondary-container px-10 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-all flex items-center justify-center"
          >
            分享我的技能
          </Link>
        </motion.div>
      </section>

      {/* 分类 + 搜索：小屏纵向分区；xl 起并排，避免 md 断点挤压 */}
      <section className="mb-12 px-4 sm:px-6" aria-label="技能分类筛选">
        <div className="max-w-5xl mx-auto rounded-2xl border border-outline-variant/10 bg-surface-container-low/95 shadow-sm ring-1 ring-black/[0.03]">
          <div className="flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:gap-0 xl:p-4">
            {/* 分类 Tab：窄屏单行横向滚动；sm+ 可换行居中 */}
            <div className="min-w-0 flex-1 xl:pr-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/70 sm:mb-2.5">
                分类
              </p>
              <div
                role="tablist"
                aria-label="按分类筛选"
                className="flex gap-2 overflow-x-auto overscroll-x-contain scrollbar-hide pb-1 pt-0.5 [-webkit-overflow-scrolling:touch] snap-x snap-mandatory sm:snap-none sm:flex-wrap sm:overflow-x-visible sm:justify-center sm:pb-0 xl:justify-start"
              >
                {HOME_FILTER_TABS.map((tab) => {
                  const selected = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="skills"
                      id={`skill-tab-${tab.id}`}
                      onClick={() => setActiveFilter(tab.id)}
                      className={`shrink-0 snap-start px-3.5 py-2 sm:px-4 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-low ${
                        selected
                          ? 'bg-surface-container-lowest text-primary font-bold shadow-sm ring-1 ring-outline-variant/10'
                          : 'text-on-surface-variant hover:bg-surface-container-high/60 hover:text-primary'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="hidden h-10 w-px shrink-0 bg-outline-variant/20 xl:block self-center"
              aria-hidden
            />

            <div className="h-px w-full shrink-0 bg-outline-variant/15 xl:hidden" aria-hidden />

            {/* 搜索：全宽易点按；xl 固定宽度靠右 */}
            <div className="w-full min-w-0 xl:w-[min(100%,18rem)] xl:flex-shrink-0 xl:self-stretch xl:flex xl:flex-col xl:justify-center">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/70 sm:mb-2.5 xl:sr-only">
                搜索
              </p>
              <label className="relative block w-full">
                <span className="sr-only">搜索技能标题或作者</span>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 z-[1] h-5 w-5 -translate-y-1/2 text-on-surface-variant"
                  aria-hidden
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索标题或作者"
                  autoComplete="off"
                  className="min-h-11 w-full rounded-xl border border-outline-variant/15 bg-surface-container-lowest pl-10 pr-3 py-2.5 text-sm text-on-surface shadow-inner shadow-black/[0.02] placeholder:text-on-surface-variant/55 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Grid */}
      <section
        id="skills"
        className="px-6 max-w-7xl mx-auto mb-20 scroll-mt-28"
        aria-live="polite"
        aria-relevant="additions removals"
      >
        {searchFilteredSkills.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-outline-variant/40 bg-surface-container-low/50 py-16 px-6 text-center">
            <p className="text-on-surface-variant font-medium">
              {searchQuery.trim()
                ? '没有匹配的技能，请换个关键词或清空搜索。'
                : '该分类下暂无内容，请试试其他分类。'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
              {searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-primary font-bold hover:underline"
                >
                  清空搜索
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="text-primary font-bold hover:underline"
              >
                查看全部
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedSkills.map((skill, index) => (
              <motion.div
                key={String(skill.id)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.25 }}
                className="group bg-surface-container-lowest rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col border border-outline-variant/5"
              >
                <Link to={`/skill/${String(skill.id)}`} className="aspect-video w-full overflow-hidden">
                  <img
                    src={skill.image}
                    alt={skill.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4 gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`${skill.tagColor} px-3 py-1 rounded-full text-[10px] font-bold tracking-wider shrink-0`}
                      >
                        {SKILL_CATEGORY_LABEL[skill.filterKey]}
                      </span>
                      {skill.versionLabel && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold shrink-0">
                          v{skill.versionLabel}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center text-on-surface-variant text-xs space-x-3 shrink-0">
                      <span className="flex items-center">
                        <Download className="w-3 h-3 mr-1" />
                        {skill.downloads}
                      </span>
                      <span className="flex items-center">
                        <MessageCircle className="w-3 h-3 mr-1" />
                        {skill.comments}
                      </span>
                    </div>
                  </div>
                  <Link to={`/skill/${String(skill.id)}`}>
                    <h3 className="font-headline font-bold text-xl mb-2 text-on-surface group-hover:text-primary transition-colors">
                      {skill.title}
                    </h3>
                  </Link>
                  <div className="flex items-center mt-auto pt-6">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-surface-container-high mr-2 overflow-hidden">
                        <img
                          src={skill.avatar}
                          alt={skill.author}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-sm font-medium text-on-surface-variant">{skill.author}</span>
                    </div>
                    <button
                      type="button"
                      className="ml-auto w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12"
              aria-label="技能列表分页"
            >
              <p className="text-sm text-on-surface-variant order-2 sm:order-1 sm:mr-4">
                共 {searchFilteredSkills.length} 条 · 每页 {PAGE_SIZE} 条
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 order-1 sm:order-2">
                <button
                  type="button"
                  onClick={() => goToPage(1)}
                  disabled={page <= 1}
                  aria-label="第一页"
                  className="inline-flex items-center gap-1 rounded-xl border border-outline-variant/30 px-3 py-2 text-sm font-bold text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronsLeft className="w-4 h-4" />
                  首页
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  aria-label="上一页"
                  className="inline-flex items-center gap-1 rounded-xl border border-outline-variant/30 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  上一页
                </button>
                <span className="text-sm font-semibold text-on-surface tabular-nums px-2 min-w-[5.5rem] text-center">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  aria-label="下一页"
                  className="inline-flex items-center gap-1 rounded-xl border border-outline-variant/30 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(totalPages)}
                  disabled={page >= totalPages}
                  aria-label="最后一页"
                  className="inline-flex items-center gap-1 rounded-xl border border-outline-variant/30 px-3 py-2 text-sm font-bold text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  末页
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          )}
          </>
        )}
      </section>

      {/* CTA Section */}
      <section className="px-6 max-w-7xl mx-auto mb-20">
        <div className="bg-surface-container rounded-[2.5rem] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="font-headline font-extrabold text-4xl mb-6 text-on-surface">
              每个人都是某种领域的专家
            </h2>
            <p className="text-on-surface-variant text-lg mb-10 max-w-xl mx-auto">
              分享你的独特技巧，帮助他人，同时构建你的个人影响力。
            </p>
            <Link
              to="/share"
              className="inline-block bg-primary text-on-primary px-12 py-4 rounded-xl font-bold hover:scale-105 transition-all shadow-lg"
            >
              开始分享
            </Link>
          </div>
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary-container/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-secondary-container/20 rounded-full blur-3xl"></div>
        </div>
      </section>
    </div>
  );
}
