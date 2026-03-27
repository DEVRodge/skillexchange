import { Star, Share2, Download, CheckCircle2 } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useUserSkills } from '../context/UserSkillsContext';
import SkillCommentsSection from '../components/SkillCommentsSection';
import SkillDetailBreadcrumbs from '../components/SkillDetailBreadcrumbs';
import UserSkillDetail from './UserSkillDetail';
import { isCatalogSkillId } from '../constants/catalogSkillIds';

const CATALOG_SKILL_TITLE = '高阶 UI 动效设计进阶指南 (2024版)';
const CATALOG_CATEGORY_LABEL = '设计资源';

export default function SkillDetail() {
  const { id } = useParams();
  const { getById } = useUserSkills();
  const userSkill = getById(id);
  if (userSkill) return <UserSkillDetail skill={userSkill} />;

  /** 非用户技能时，仅首页目录卡数字 id（1…N）展示演示详情；其余视为无效 */
  if (!isCatalogSkillId(id)) {
    return <Navigate to="/404" replace />;
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="pt-24 px-6 max-w-7xl mx-auto">
        <SkillDetailBreadcrumbs categoryLabel={CATALOG_CATEGORY_LABEL} skillTitle={CATALOG_SKILL_TITLE} />

        {/* Header Section */}
        <header className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">{CATALOG_SKILL_TITLE}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden">
                    <img 
                      className="w-full h-full object-cover" 
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" 
                      alt="Alex Chen"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-bold text-on-surface">Alex Chen</span>
                </div>
                <div className="h-4 w-[1px] bg-outline-variant opacity-30"></div>
                <time className="text-on-surface-variant text-sm">发布于 2024年3月15日</time>
                <div className="flex items-center gap-1 px-3 py-1 bg-tertiary-container/20 text-on-tertiary-container rounded-full text-xs font-bold tracking-wider">
                  <Star className="w-3 h-3 fill-current" />
                  精选资源
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 bg-surface-container rounded-xl text-on-surface-variant font-medium hover:bg-surface-container-high transition-colors"
              >
                <Share2 className="w-4 h-4" />
                分享
              </button>
            </div>
          </div>
        </header>

        {/* Content Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Description and Preview */}
          <div className="lg:col-span-8 space-y-8">
            {/* Preview Gallery */}
            <div className="bg-surface-container-lowest rounded-[2rem] overflow-hidden p-2 shadow-sm border border-outline-variant/10">
              <div className="aspect-video relative rounded-[1.8rem] overflow-hidden group">
                <img 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  src="https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80" 
                  alt="Preview"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-8">
                  <p className="text-white/80 text-sm font-medium">预览图 1: 核心动效曲线展示</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <section className="bg-surface-container rounded-[2rem] p-10">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="w-1.5 h-6 bg-primary rounded-full"></span>
                技能简介
              </h2>
              <div className="prose prose-on-surface max-w-none space-y-4 leading-relaxed opacity-90">
                <p>这份指南涵盖了现代 UI 设计中动效的核心原则。我们不仅仅讨论如何让物体移动，更深入探讨如何通过动效传达品牌价值、提升用户交互体验以及解决复杂的可用性问题。</p>
                <p>包含 50+ 个实战案例，支持 Figma 和 After Effects 源文件。无论你是初学者还是资深设计师，都能从中找到提升作品质感的关键钥匙。</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 list-none p-0">
                  <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-secondary" />
                    <span>缓动函数深度解析</span>
                  </li>
                  <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-secondary" />
                    <span>交互反馈心理学</span>
                  </li>
                  <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-secondary" />
                    <span>Lottie 导出与优化</span>
                  </li>
                  <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-secondary" />
                    <span>Figma 高级原型技巧</span>
                  </li>
                </ul>
              </div>
            </section>

            {id ? (
              <SkillCommentsSection skillId={id} skillTitle={CATALOG_SKILL_TITLE} />
            ) : null}
          </div>

          {/* Right: Download Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Download Card */}
              <div className="bg-surface-container-highest rounded-[2.5rem] p-8 shadow-xl shadow-primary/5 border border-white/40">
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
                    <Download className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-extrabold mb-2">获取技能包</h3>
                  <p className="text-on-surface-variant text-sm">压缩文件包包含 PDF 与 源文件</p>
                </div>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center p-4 bg-white/50 rounded-2xl">
                    <span className="text-on-surface-variant text-sm font-medium">文件大小</span>
                    <span className="font-bold">124.5 MB</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/50 rounded-2xl">
                    <span className="text-on-surface-variant text-sm font-medium">下载次数</span>
                    <span className="font-bold">8,429 次</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/50 rounded-2xl">
                    <span className="text-on-surface-variant text-sm font-medium">文件格式</span>
                    <span className="font-bold">ZIP / FIG / AE</span>
                  </div>
                </div>
                <button className="w-full py-6 bg-gradient-to-br from-primary to-primary-dim text-white rounded-[1.5rem] font-black text-xl flex items-center justify-center gap-3 hover:scale-[1.03] active:scale-95 transition-all shadow-2xl shadow-primary/30">
                  立即下载
                </button>
                <p className="mt-6 text-center text-[10px] text-on-surface-variant/60 leading-tight">
                  下载即代表您同意我们的《资源使用协议》，严禁用于非法传播或商业转售。
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
