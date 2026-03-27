import type { FormEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Code,
  MoreHorizontal,
  Sparkles,
  TrendingUp,
  Video,
  CloudUpload,
  Camera,
  Rocket,
  GitBranch,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SKILL_CATEGORIES, type SkillCategoryId } from '../constants/skillCategories';
import { useUserSkills } from '../context/UserSkillsContext';
import { useAuth } from '../context/AuthContext';
import { getLatestVersion, isValidSemverTriple, suggestNextPatchVersion } from '../lib/skillVersionUtils';

const CATEGORY_ICONS: Record<SkillCategoryId, ReactNode> = {
  content: <Video className="w-5 h-5" />,
  office: <Briefcase className="w-5 h-5" />,
  dev: <Code className="w-5 h-5" />,
  life: <Sparkles className="w-5 h-5" />,
  finance: <TrendingUp className="w-5 h-5" />,
  other: <MoreHorizontal className="w-5 h-5" />,
};

const MAX_COVER_BYTES = 350 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('read failed'));
    r.readAsDataURL(file);
  });
}

export default function ShareSkill() {
  const { isLoggedIn, userLabel } = useAuth();
  const location = useLocation();
  const { skillId } = useParams<{ skillId: string }>();
  const navigate = useNavigate();
  const { getById, addSkill, updateSkill } = useUserSkills();

  const isEdit = Boolean(skillId);
  const existing = skillId ? getById(skillId) : undefined;
  const latest = existing ? getLatestVersion(existing) : undefined;

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<SkillCategoryId>('dev');
  const [description, setDescription] = useState('');
  /** 新建：首包文件名；编辑：仅在选择「新迭代」文件时使用 */
  const [packageFileName, setPackageFileName] = useState<string | null>(null);
  const [coverDataUrl, setCoverDataUrl] = useState<string | null>(null);
  const [initialReleaseNotes, setInitialReleaseNotes] = useState('');
  /** 首版版本号（新建必填） */
  const [initialVersion, setInitialVersion] = useState('1.0.0');
  const [newIterPackageFileName, setNewIterPackageFileName] = useState<string | null>(null);
  const [nextVersionInput, setNextVersionInput] = useState('1.0.1');
  const [iterationNotes, setIterationNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !existing) return;
    setTitle(existing.title);
    setCategoryId(existing.categoryId);
    setDescription(existing.description);
    const lv = getLatestVersion(existing);
    setCoverDataUrl(lv?.coverDataUrl ?? null);
    setPackageFileName(null);
    setNewIterPackageFileName(null);
    setIterationNotes('');
    setNextVersionInput(lv ? suggestNextPatchVersion(lv.version) : '1.0.1');
  }, [isEdit, existing]);

  if (!isLoggedIn) {
    return (
      <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
    );
  }
  if (skillId && !existing) {
    return <Navigate to="/my-skills" replace />;
  }

  async function onCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_COVER_BYTES) {
      setError(`封面图片需小于 ${Math.floor(MAX_COVER_BYTES / 1024)}KB，以便保存在本地`);
      e.target.value = '';
      return;
    }
    try {
      const data = await readFileAsDataUrl(f);
      setCoverDataUrl(data);
      setError(null);
    } catch {
      setError('封面读取失败，请换一张图片');
    }
  }

  function onPackageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setPackageFileName(f ? f.name : null);
    setError(null);
  }

  function onNewIterPackageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setNewIterPackageFileName(f ? f.name : null);
    setError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('请填写技能名称');
      return;
    }
    if (!description.trim()) {
      setError('请填写技能描述');
      return;
    }

    if (!isEdit) {
      if (!initialVersion.trim()) {
        setError('请填写首版版本号');
        return;
      }
      if (!isValidSemverTriple(initialVersion)) {
        setError('首版版本号格式须为 x.y.z，例如 1.0.0');
        return;
      }
      if (!initialReleaseNotes.trim()) {
        setError('请填写首版迭代说明');
        return;
      }
      if (!packageFileName) {
        setError('请上传 ZIP 格式的 skills 包');
        return;
      }
      if (!coverDataUrl) {
        setError('请上传封面图');
        return;
      }
      addSkill({
        title: title.trim(),
        categoryId,
        description: description.trim(),
        ownerLabel: userLabel,
        packageFileName,
        coverDataUrl,
        status: 'published',
        initialVersion: initialVersion.trim(),
        initialReleaseNotes: initialReleaseNotes.trim(),
      });
      navigate('/my-skills');
      return;
    }

    if (!skillId || !existing) return;
    const lv = getLatestVersion(existing);
    const effectiveCover = coverDataUrl ?? lv?.coverDataUrl ?? null;
    if (!effectiveCover) {
      setError('请上传封面图');
      return;
    }

    if (newIterPackageFileName) {
      if (!nextVersionInput.trim()) {
        setError('请填写新版本号');
        return;
      }
      if (!isValidSemverTriple(nextVersionInput)) {
        setError('新版本号格式须为 x.y.z，例如 1.0.1');
        return;
      }
      if (!iterationNotes.trim()) {
        setError('请填写本迭代说明');
        return;
      }
      updateSkill(skillId, {
        title: title.trim(),
        categoryId,
        description: description.trim(),
        appendVersion: {
          version: nextVersionInput.trim(),
          packageFileName: newIterPackageFileName,
          coverDataUrl: coverDataUrl ?? lv?.coverDataUrl ?? null,
          releaseNotes: iterationNotes.trim(),
          createdAt: Date.now(),
        },
      });
    } else {
      updateSkill(skillId, {
        title: title.trim(),
        categoryId,
        description: description.trim(),
        latestCoverDataUrl: coverDataUrl,
      });
    }
    navigate('/my-skills');
  }

  return (
    <main className="pt-24 pb-20 px-4 min-h-screen flex items-center justify-center bg-surface">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-surface-container-lowest rounded-[2rem] shadow-sm p-8 md:p-12 relative overflow-hidden border border-outline-variant/10"
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-secondary-container/20 rounded-full blur-3xl" />

        <header className="relative mb-12 text-center">
          <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface mb-2">
            {isEdit ? '编辑技能' : '发布您的技能'}
          </h1>
          <p className="text-on-surface-variant text-lg">
            {isEdit
              ? '带 * 的项均为必填。上传新 ZIP 发布新迭代时，还须填写新版本号与本迭代说明。'
              : '带 * 的项均为必填；首版需填写版本号、迭代说明并上传技能包与封面。'}
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="relative mb-6 rounded-xl bg-red-500/10 text-red-700 text-sm px-4 py-3 border border-red-500/20"
          >
            {error}
          </div>
        )}

        <form className="space-y-8 relative" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
              技能名称 <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full bg-surface-container-low border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 font-medium transition-all"
              placeholder="填写将在列表与详情中展示的技能标题，例如：零基础 Python 自动化 / 精品手冲入门"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
              选择分类 <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {SKILL_CATEGORIES.map((cat) => (
                <label key={cat.id} className="cursor-pointer group">
                  <input
                    className="peer hidden"
                    name="category"
                    type="radio"
                    checked={categoryId === cat.id}
                    onChange={() => setCategoryId(cat.id)}
                  />
                  <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-surface-container-low border-2 border-transparent peer-checked:border-primary peer-checked:bg-primary-container/20 group-hover:bg-surface-container transition-all">
                    <span className="text-primary">{CATEGORY_ICONS[cat.id]}</span>
                    <span className="text-sm font-semibold">{cat.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
              技能描述 <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full bg-surface-container-low border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 font-medium transition-all resize-none"
              placeholder="简要描述您的技能亮点和教学内容…"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {!isEdit && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-1">
                <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                  首版版本号 <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full bg-surface-container-low border-none rounded-xl px-6 py-3 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 font-mono text-sm transition-all"
                  placeholder="例如 1.0.0"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={initialVersion}
                  onChange={(e) => setInitialVersion(e.target.value)}
                />
                <p className="text-[11px] text-on-surface-variant px-1">格式：主版本.次版本.修订号（仅数字与点）</p>
              </div>
              <div className="space-y-2 sm:col-span-1">
                <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                  首版迭代说明 <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="w-full bg-surface-container-low border-none rounded-xl px-6 py-3 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 text-sm transition-all resize-none min-h-[88px]"
                  placeholder="例如：首个公开版本，包含基础章节……"
                  rows={3}
                  value={initialReleaseNotes}
                  onChange={(e) => setInitialReleaseNotes(e.target.value)}
                />
              </div>
            </div>
          )}

          {isEdit && latest && (
            <div className="rounded-2xl border border-outline-variant/15 bg-surface-container-low/60 px-4 py-3 text-sm">
              <p className="font-headline font-bold text-on-surface mb-1 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-primary" />
                当前最新版本
              </p>
              <p className="text-on-surface-variant">
                <span className="font-mono font-bold text-primary">v{latest.version}</span>
                {latest.packageFileName && (
                  <span className="ml-2">· {latest.packageFileName}</span>
                )}
              </p>
              <p className="text-xs text-on-surface-variant/80 mt-2">
                共 {existing?.versions.length ?? 0} 条迭代记录；若要发布新迭代，请填写下方版本号与说明，并上传 ZIP。
              </p>
            </div>
          )}

          {isEdit && (
            <div className="space-y-4 rounded-2xl border border-primary-container/25 bg-primary-container/5 p-4 sm:p-5">
              <div>
                <p className="font-headline font-bold text-sm tracking-wider text-on-surface">
                  新迭代信息 <span className="text-red-500">*</span>
                </p>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  上传「发布新迭代」ZIP 发布新版本时，须填写新版本号与迭代说明；仅保存技能信息而不发新包时无需填写。
                </p>
              </div>
              <div className="space-y-2">
                <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                  新版本号 <span className="text-red-500">*</span>
                  <span className="text-on-surface-variant font-normal text-xs font-body ml-1">（发新包时必填）</span>
                </label>
                <input
                  className="w-full max-w-md bg-surface-container-low border-none rounded-xl px-6 py-3 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 font-mono text-sm transition-all"
                  placeholder="例如 1.0.1"
                  type="text"
                  autoComplete="off"
                  value={nextVersionInput}
                  onChange={(e) => setNextVersionInput(e.target.value)}
                />
                <p className="text-[11px] text-on-surface-variant px-1">格式：x.y.z（主版本.次版本.修订号）</p>
              </div>
              <div className="space-y-2">
                <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                  迭代说明 <span className="text-red-500">*</span>
                  <span className="text-on-surface-variant font-normal text-xs font-body ml-1">（发新包时必填）</span>
                </label>
                <textarea
                  className="w-full bg-surface-container-low border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-on-surface-variant/50 text-sm transition-all resize-none"
                  placeholder="说明本次更新内容，将显示在版本时间线中"
                  rows={4}
                  value={iterationNotes}
                  onChange={(e) => setIterationNotes(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                {isEdit ? (
                  <>发布新迭代（ZIP）— 可选；若上传须与上方「新迭代信息」一并填写完整</>
                ) : (
                  <>
                    上传 skills 文件 <span className="text-red-500">*</span>
                  </>
                )}
              </label>
              <div className="relative group cursor-pointer border-2 border-dashed border-outline-variant/30 rounded-xl bg-surface-container-low p-6 hover:border-primary/50 transition-colors">
                <input
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  type="file"
                  accept=".zip,application/zip"
                  onChange={isEdit ? onNewIterPackageChange : onPackageChange}
                />
                <div className="text-center pointer-events-none">
                  <CloudUpload className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-xs font-semibold text-on-surface">
                    {isEdit ? '选择新 ZIP 即发布新版本' : '点击或拖拽上传'}
                  </p>
                  <p className="text-[10px] text-on-surface-variant mt-1 leading-relaxed px-1">
                    ZIP 格式的 skills 包（.zip），最大 100MB
                  </p>
                  {(isEdit ? newIterPackageFileName : packageFileName) && (
                    <p className="text-[11px] text-primary font-bold mt-2 truncate">
                      {isEdit ? newIterPackageFileName : packageFileName}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-headline font-bold text-sm tracking-wider text-on-surface px-1">
                设置封面 <span className="text-red-500">*</span>
              </label>
              <div className="relative group cursor-pointer rounded-xl overflow-hidden aspect-video bg-surface-container shadow-inner">
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  onChange={onCoverChange}
                />
                {coverDataUrl ? (
                  <img
                    className="w-full h-full object-cover"
                    src={coverDataUrl}
                    alt="封面预览"
                  />
                ) : (
                  <>
                    <img
                      className="w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-500"
                      src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80"
                      alt=""
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-on-surface/5 group-hover:bg-on-surface/10 transition-colors pointer-events-none">
                      <Camera className="w-6 h-6 text-on-surface/60 mb-1" />
                      <span className="text-xs font-bold text-on-surface/70">上传封面</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            {isEdit && (
              <Link
                to="/my-skills"
                className="flex-1 py-4 text-center rounded-2xl font-headline font-bold border border-outline-variant/30 text-on-surface hover:bg-surface-container transition-colors"
              >
                取消
              </Link>
            )}
            <button
              className="flex-1 py-5 bg-gradient-to-br from-primary to-primary-dim text-on-primary rounded-2xl font-headline font-extrabold text-xl shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              type="submit"
            >
              <Rocket className="w-6 h-6" />
              {isEdit ? (newIterPackageFileName ? '保存并发布新版本' : '保存修改') : '发布技能'}
            </button>
          </div>
          <p className="text-center text-on-surface-variant text-xs opacity-60">
            点击{isEdit ? '保存' : '发布'}即表示您同意 uuskills 的{' '}
            <Link className="underline text-primary hover:opacity-90" to="/terms">
              服务条款
            </Link>{' '}
            和{' '}
            <Link className="underline text-primary hover:opacity-90" to="/privacy">
              隐私政策
            </Link>
          </p>
        </form>
      </motion.div>
    </main>
  );
}
