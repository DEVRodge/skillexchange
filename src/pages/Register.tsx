import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Shield, Lock, Eye, EyeOff, Github, X } from 'lucide-react';
import UuSkillsLogo from '../components/UuSkillsLogo';
import WeChatGlyph from '../components/icons/WeChatGlyph';
import { buildGithubAuthorizeUrl, buildWechatQrConnectUrl } from '../lib/oauth';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [showPassword, setShowPassword] = useState(false);
  const [account, setAccount] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [toast, setToast] = useState<string | null>(null);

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
      setToast('请填写电子邮箱或手机号');
      return;
    }
    if (!code.trim()) {
      setToast('请填写验证码');
      return;
    }
    if (!password || password.length < 8) {
      setToast('请设置至少 8 位密码');
      return;
    }
    login(account.trim());
    navigate(redirectTo.startsWith('/') ? redirectTo : '/', { replace: true });
  }

  function handleSendCode() {
    if (!account.trim()) {
      setToast('请先填写电子邮箱或手机号');
      return;
    }
    setToast('验证码将由后端发送（演示环境未真实发短信/邮件）。');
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
          <h1 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight mb-2">创建您的账号</h1>
          <p className="text-on-surface-variant font-medium">开启技能共享之旅，与创作者同行</p>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="reg-account">
                电子邮箱 / 手机号
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="reg-account"
                  name="account"
                  type="text"
                  autoComplete="email"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="name@example.com 或手机号"
                  className="block w-full pl-11 pr-4 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-xl transition-all placeholder:text-outline-variant text-on-surface"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="reg-code">
                验证码
              </label>
              <div className="flex gap-3">
                <div className="relative group flex-1 min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                    <Shield className="w-5 h-5" />
                  </div>
                  <input
                    id="reg-code"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="输入验证码"
                    className="block w-full pl-11 pr-4 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-xl transition-all placeholder:text-outline-variant text-on-surface"
                  />
                </div>
                <button
                  className="shrink-0 bg-surface-container text-primary font-headline font-bold px-4 rounded-xl hover:bg-primary/10 transition-all active:scale-95 whitespace-nowrap text-sm border border-outline-variant/20"
                  type="button"
                  onClick={handleSendCode}
                >
                  获取验证码
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="reg-password">
                设置密码
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="reg-password"
                  name="password"
                  autoComplete="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 8 位字符"
                  className="block w-full pl-11 pr-11 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-xl transition-all placeholder:text-outline-variant text-on-surface"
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

            <button
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-br from-primary to-primary-dim text-white font-bold text-base shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              type="submit"
            >
              立即注册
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

          <footer className="mt-10 space-y-4 text-center">
            <p className="text-sm font-medium text-on-surface-variant">
              已有账号？{' '}
              <Link className="text-primary font-bold hover:underline" to="/login">
                立即登录
              </Link>
            </p>
            <p className="text-[11px] leading-relaxed text-outline px-1">
              点击注册即表示您已阅读并同意我们的
              <Link
                className="text-on-surface hover:text-primary transition-colors underline decoration-outline-variant/50 mx-0.5"
                to="/terms"
              >
                《服务条款》
              </Link>
              与
              <Link
                className="text-on-surface hover:text-primary transition-colors underline decoration-outline-variant/50 mx-0.5"
                to="/privacy"
              >
                《隐私政策》
              </Link>
            </p>
          </footer>
        </div>
      </motion.div>
    </main>
  );
}
