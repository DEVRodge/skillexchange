import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Package,
  Pencil,
  Trash2,
  EyeOff,
  Eye,
  Plus,
  Calendar,
  FolderOpen,
} from 'lucide-react';
import { useUserSkills } from '../context/UserSkillsContext';
import { useAuth } from '../context/AuthContext';
import { SKILL_CATEGORY_LABEL } from '../constants/skillCategories';
import ConfirmDialog from '../components/ConfirmDialog';
import { getLatestVersion } from '../lib/skillVersionUtils';
import type { UserPublishedSkill } from '../types/userPublishedSkill';

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MySkills() {
  const { isLoggedIn } = useAuth();
  const loc = useLocation();
  const { skills, deleteSkill, setStatus } = useUserSkills();
  const [deleteTarget, setDeleteTarget] = useState<UserPublishedSkill | null>(null);

  if (!isLoggedIn) {
    return (
      <Navigate to={`/login?redirect=${encodeURIComponent(loc.pathname)}`} replace />
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="pt-28 px-6 max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <div>
            <h1 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight mb-2">
              我的技能
            </h1>
            <p className="text-on-surface-variant">
              管理您发布的 skills 包：编辑内容、发布新迭代、上架/下架或删除。
            </p>
          </div>
          <Link
            to="/share"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary to-primary-dim text-on-primary px-6 py-3 font-bold shadow-md hover:scale-[1.02] transition-transform shrink-0"
          >
            <Plus className="w-5 h-5" />
            发布新技能
          </Link>
        </header>

        {skills.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-outline-variant/40 bg-surface-container-low/50 py-20 px-8 text-center"
          >
            <FolderOpen className="w-14 h-14 text-outline-variant mx-auto mb-4 opacity-80" />
            <p className="text-on-surface font-semibold mb-2">还没有发布任何技能</p>
            <p className="text-on-surface-variant text-sm mb-8 max-w-md mx-auto">
              在发布页填写信息并上传 ZIP 格式的 skills 包，即可在此管理。
            </p>
            <Link
              to="/share"
              className="inline-flex items-center gap-2 rounded-xl bg-primary text-on-primary px-8 py-3 font-bold hover:opacity-95"
            >
              <Plus className="w-5 h-5" />
              去发布
            </Link>
          </motion.div>
        ) : (
          <ul className="space-y-4">
            {skills.map((skill, index) => {
              const latest = getLatestVersion(skill);
              const verCount = skill.versions.length;
              return (
              <motion.li
                key={skill.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-2xl border border-outline-variant/10 bg-surface-container-lowest p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          skill.status === 'published'
                            ? 'bg-secondary-container/40 text-on-secondary-container'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {skill.status === 'published' ? '已上架' : '已下架'}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary-container/30 text-primary">
                        {SKILL_CATEGORY_LABEL[skill.categoryId]}
                      </span>
                      {latest && (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-surface-container-high font-mono text-on-surface">
                          v{latest.version}
                          {verCount > 1 ? ` · ${verCount} 版` : ''}
                        </span>
                      )}
                    </div>
                    <h2 className="font-headline text-xl font-bold text-on-surface mb-2 truncate">
                      {skill.title}
                    </h2>
                    {skill.description ? (
                      <p className="text-sm text-on-surface-variant line-clamp-2 mb-3">{skill.description}</p>
                    ) : (
                      <p className="text-sm text-outline italic mb-3">暂无描述</p>
                    )}
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        更新 {formatDate(skill.updatedAt)}
                      </span>
                      {latest?.packageFileName && (
                        <span className="inline-flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5" />
                          {latest.packageFileName}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch lg:w-36 shrink-0">
                    <Link
                      to={`/skill/${skill.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-surface-container text-primary hover:bg-surface-container-high"
                    >
                      <Eye className="w-4 h-4" />
                      查看
                    </Link>
                    <Link
                      to={`/share/${skill.id}/edit`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high"
                    >
                      <Pencil className="w-4 h-4" />
                      编辑
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setStatus(skill.id, skill.status === 'published' ? 'offline' : 'published')
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                    >
                      {skill.status === 'published' ? (
                        <>
                          <EyeOff className="w-4 h-4" />
                          下架
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          上架
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(skill)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 bg-red-500/10 hover:bg-red-500/15"
                    >
                      <Trash2 className="w-4 h-4" />
                      删除
                    </button>
                  </div>
                </div>
              </motion.li>
            );
            })}
          </ul>
        )}
      </main>

      <ConfirmDialog
        open={!!deleteTarget}
        title="删除此技能？"
        description="删除后无法恢复，已下载的用户可能仍保留副本。确定要删除吗？"
        confirmText="删除"
        cancelText="取消"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSkill(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
