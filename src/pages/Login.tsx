import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, Github, X } from 'lucide-react';
import UuSkillsLogo from '../components/UuSkillsLogo';
import WeChatGlyph from '../components/icons/WeChatGlyph';
import { loadLoginRemember, saveLoginRemember } from '../lib/authStorage';
import { buildGithubAuthorizeUrl, buildWechatQrConnectUrl } from '../lib/oauth';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [showPassword, setShowPassword] = useState(false);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const { remember, account: last } = loadLoginRemember();
    setRememberMe(remember);
    if (last) setAccount(last);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!account.trim()) {
      setToast('请填写账号');
      return;
    }
    if (!password) {
      setToast('请填写密码');
      return;
    }
    saveLoginRemember(rememberMe, account);
    login(account.trim());
    navigate(redirectTo.startsWith('/') ? redirectTo : '/', { replace: true });
  }

  function handleWechatLogin() {
    const url = buildWechatQrConnectUrl();
    if (!url) {
      setToast(
        '微信一键登录需配置：在 .env.local 中设置 VITE_WECHAT_OPEN_APP_ID，并在微信开放平台配置回调地址为 ' +
          window.location.origin +
          '/oauth/wechat/callback',
      );
      return;
    }
    window.location.href = url;
  }

  function handleGithubLogin() {
    const url = buildGithubAuthorizeUrl();
    if (!url) {
      setToast(
        'GitHub 一键登录需配置：在 .env.local 中设置 VITE_GITHUB_OAUTH_CLIENT_ID，并在 GitHub OAuth App 中设置回调为 ' +
          window.location.origin +
          '/oauth/github/callback',
      );
      return;
    }
    window.location.href = url;
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-surface relative">
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-6 left-4 right-4 z-50 flex justify-center md:left-auto md:right-8 md:max-w-md"
          >
            <div className="flex items-start gap-3 rounded-2xl bg-on-surface px-4 py-3 text-white shadow-lg">
              <p className="text-sm leading-relaxed flex-1">{toast}</p>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="shrink-0 rounded-lg p-1 hover:bg-white/10"
                aria-label="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-4">
            <UuSkillsLogo variant="wordmark" />
          </div>
          <h1 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight mb-2">欢迎回来</h1>
          <p className="text-on-surface-variant font-medium">继续您的技能探索之旅</p>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="account">
                账号
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  className="block w-full pl-11 pr-4 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-xl transition-all placeholder:text-outline-variant text-on-surface"
                  id="account"
                  name="account"
                  autoComplete="username"
                  placeholder="邮箱或手机号码"
                  type="text"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="block text-sm font-semibold text-on-surface-variant" htmlFor="password">
                  密码
                </label>
                <Link
                  className="text-xs font-semibold text-primary hover:underline transition-all"
                  to="/forgot-password"
                >
                  忘记密码？
                </Link>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  className="block w-full pl-11 pr-11 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-xl transition-all placeholder:text-outline-variant text-on-surface"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="输入登录密码"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline hover:text-primary transition-colors"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center px-1">
              <input
                className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary focus:ring-offset-0 bg-surface-container-low transition-all cursor-pointer"
                id="remember"
                name="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="ml-3 text-sm font-medium text-on-surface-variant cursor-pointer" htmlFor="remember">
                记住我（仅保存账号，不保存密码）
              </label>
            </div>

            <button
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-br from-primary to-primary-dim text-white font-bold text-base shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              type="submit"
            >
              登 录
            </button>
          </form>

          <div className="mt-10">
            <div className="relative flex items-center mb-6">
              <div className="flex-grow border-t border-outline-variant/20" />
              <span className="flex-shrink mx-4 text-xs font-bold text-outline-variant tracking-wider text-center">
                或使用第三方一键登录
              </span>
              <div className="flex-grow border-t border-outline-variant/20" />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleWechatLogin}
                className="flex flex-1 items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#07C160] text-white font-bold text-sm shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
              >
                <WeChatGlyph className="w-5 h-5 shrink-0" />
                微信一键登录
              </button>
              <button
                type="button"
                onClick={handleGithubLogin}
                className="flex flex-1 items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#24292f] text-white font-bold text-sm shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
              >
                <Github className="w-5 h-5 shrink-0" />
                GitHub 一键登录
              </button>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm font-medium text-on-surface-variant">
          还没有账号？{' '}
          <Link className="text-primary font-bold hover:underline ml-1" to="/register">
            立即注册
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
