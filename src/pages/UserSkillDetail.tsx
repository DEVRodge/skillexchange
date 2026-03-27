import { useEffect, useMemo } from 'react';
import { Download, Package, Pencil } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { SKILL_CATEGORY_LABEL, type SkillCategoryId } from '../constants/skillCategories';
import SkillCommentsSection from '../components/SkillCommentsSection';
import SkillDetailBreadcrumbs from '../components/SkillDetailBreadcrumbs';
import { useAuth } from '../context/AuthContext';
import { useDisplayName } from '../hooks/useDisplayName';
import { getLatestVersion } from '../lib/skillVersionUtils';
import type { SkillVersion, UserPublishedSkill } from '../types/userPublishedSkill';

const FALLBACK_COVER: Record<SkillCategoryId, string> = {
  content: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
  office: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80',
  dev: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=80',
  life: 'https://images.unsplash.com/photo-1544787210-2827443cb69e?auto=format&fit=crop&w=1200&q=80',
  finance: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
  other: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
};

type Props = { skill: UserPublishedSkill };

function formatVersionTime(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function VersionRow({
  v,
  active,
  onSelect,
}: {
  v: SkillVersion;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left rounded-2xl px-4 py-3 transition-colors border ${
        active
          ? 'bg-primary-container/25 border-primary/40 shadow-sm'
          : 'bg-white/40 border-transparent hover:bg-white/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-mono font-bold text-sm text-primary">v{v.version}</span>
        <span className="text-[10px] text-on-surface-variant shrink-0">{formatVersionTime(v.createdAt)}</span>
      </div>
      <p className="text-xs text-on-surface-variant line-clamp-2">{v.releaseNotes || '—'}</p>
    </button>
  );
}

export default function UserSkillDetail({ skill }: Props) {
  const { isLoggedIn, userLabel } = useAuth();
  const displayName = useDisplayName();
  const ownerLabel = skill.ownerLabel?.trim() ?? '';
  const isOwner = isLoggedIn && userLabel.trim() === ownerLabel;
  /** 本人查看可显示昵称，他人或未登录显示账号标识 */
  const publisherLine = isOwner ? displayName : ownerLabel || '—';
  const cat = SKILL_CATEGORY_LABEL[skill.categoryId];
  const [searchParams, setSearchParams] = useSearchParams();
  const paramVid = searchParams.get('v');

  const latest = getLatestVersion(skill);

  const selected = useMemo(() => {
    if (!skill.versions.length) return undefined;
    if (paramVid) {
      const found = skill.versions.find((x) => x.id === paramVid);
      if (found) return found;
    }
    return latest;
  }, [skill.versions, paramVid, latest]);

  useEffect(() => {
    if (!latest) return;
    if (paramVid && !skill.versions.some((x) => x.id === paramVid)) {
      setSearchParams({ v: latest.id }, { replace: true });
    }
  }, [paramVid, skill.versions, latest, setSearchParams]);

  const cover =
    (selected?.coverDataUrl ?? latest?.coverDataUrl) ?? FALLBACK_COVER[skill.categoryId];
  const time = new Date(skill.updatedAt).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="pt-24 px-6 max-w-7xl mx-auto">
        {skill.status === 'offline' && (
          <div className="mb-6 rounded-2xl bg-tertiary-container/25 border border-tertiary-container/40 px-4 py-3 text-sm text-on-tertiary-container font-medium text-center">
            该技能已下架，首页不再展示。
            {isOwner && ' 您仍可在「我的技能」中管理。'}
          </div>
        )}

        <SkillDetailBreadcrumbs categoryLabel={cat} skillTitle={skill.title} />

        <header className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">{skill.title}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="px-3 py-1 rounded-full bg-primary-container/30 text-primary text-xs font-bold">
                  {cat}
                </span>
                {latest && (
                  <span className="px-3 py-1 rounded-full bg-secondary-container/30 text-on-secondary-container text-xs font-bold font-mono">
                    最新 v{latest.version}
                  </span>
                )}
                <span className="text-on-surface-variant">更新于 {time}</span>
                <span className="text-on-surface-variant">发布者：{publisherLine}</span>
              </div>
            </div>
            {isOwner && (
              <Link
                to={`/share/${skill.id}/edit`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-surface-container text-primary font-bold hover:bg-surface-container-high transition-colors shrink-0"
              >
                <Pencil className="w-4 h-4" />
                编辑此技能
              </Link>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-lowest rounded-[2rem] overflow-hidden p-2 shadow-sm border border-outline-variant/10"
            >
              <div className="aspect-video relative rounded-[1.8rem] overflow-hidden">
                <img
                  src={cover}
                  alt=""
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {selected && (
                  <div className="absolute bottom-3 left-3 rounded-full bg-black/60 text-white text-xs px-3 py-1 font-mono backdrop-blur-sm">
                    预览：v{selected.version}
                  </div>
                )}
              </div>
            </motion.div>

            <section className="bg-surface-container rounded-[2rem] p-8 md:p-10">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="w-1.5 h-6 bg-primary rounded-full" />
                技能简介
              </h2>
              <p className="text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                {skill.description || '作者未填写描述。'}
              </p>
            </section>

            {selected && (
              <section className="bg-surface-container-lowest rounded-[2rem] p-8 md:p-10 border border-outline-variant/10">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-secondary rounded-full" />
                  本版本说明（v{selected.version}）
                </h2>
                <p className="text-on-surface-variant leading-relaxed whitespace-pre-wrap text-sm">
                  {selected.releaseNotes || '无说明'}
                </p>
              </section>
            )}

            <SkillCommentsSection skillId={skill.id} skillTitle={skill.title} />
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <div className="bg-surface-container-highest rounded-[2.5rem] p-6 shadow-xl shadow-primary/5 border border-white/40">
                <h3 className="font-headline font-bold text-lg mb-4 text-on-surface">迭代记录</h3>
                <div className="space-y-2 max-h-[min(60vh,28rem)] overflow-y-auto pr-1">
                  {skill.versions.map((v) => (
                    <VersionRow
                      key={v.id}
                      v={v}
                      active={selected?.id === v.id}
                      onSelect={() => setSearchParams({ v: v.id }, { replace: true })}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-highest rounded-[2.5rem] p-8 shadow-xl shadow-primary/5 border border-white/40">
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
                    <Download className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-extrabold mb-2">skills 包</h3>
                  <p className="text-on-surface-variant text-sm">
                    {selected ? `当前查看 v${selected.version}` : '选择左侧版本'}
                  </p>
                </div>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center p-4 bg-white/50 rounded-2xl gap-4">
                    <span className="text-on-surface-variant text-sm font-medium shrink-0">文件名</span>
                    <span className="font-bold text-right text-sm truncate">
                      {selected?.packageFileName ?? '未记录'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/50 rounded-2xl">
                    <span className="text-on-surface-variant text-sm font-medium">格式</span>
                    <span className="font-bold">ZIP</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="w-full py-6 bg-gradient-to-br from-primary to-primary-dim text-white rounded-[1.5rem] font-black text-xl flex items-center justify-center gap-3 hover:scale-[1.02] transition-all shadow-2xl shadow-primary/30 opacity-90 cursor-not-allowed"
                  disabled
                  title="接入后端后可下载"
                >
                  <Package className="w-6 h-6" />
                  立即下载（待接入）
                </button>
                <p className="mt-4 text-center text-[10px] text-on-surface-variant/60">
                  当前为前端演示，文件未上传至服务器。
                </p>
              </div>

              {isLoggedIn ? (
                <Link
                  to="/my-skills"
                  className="block w-full py-4 text-center rounded-2xl font-bold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  返回我的技能
                </Link>
              ) : (
                <Link
                  to="/"
                  className="block w-full py-4 text-center rounded-2xl font-bold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  返回首页
                </Link>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
