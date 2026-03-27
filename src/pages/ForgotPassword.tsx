import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import UuSkillsLogo from '../components/UuSkillsLogo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-surface">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex mb-4">
            <UuSkillsLogo variant="wordmark" />
          </div>
          <h1 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight mb-2">
            重置密码
          </h1>
          <p className="text-on-surface-variant text-sm">
            输入注册邮箱或手机号绑定的邮箱，我们将发送重置链接（需后端接入后真实发送）
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/10">
          {!submitted ? (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="reset-email">
                  邮箱
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="reset-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="block w-full pl-11 pr-4 py-3.5 bg-surface-container-low border-transparent focus:ring-2 focus:ring-primary/30 rounded-xl text-on-surface placeholder:text-outline-variant"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-primary-dim text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                发送重置链接
              </button>
            </form>
          ) : (
            <div className="text-center py-4">
              <CheckCircle2 className="w-14 h-14 text-secondary mx-auto mb-4" aria-hidden />
              <p className="text-on-surface font-semibold mb-2">请求已记录</p>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-6">
                若 <span className="text-on-surface font-medium">{email}</span>{' '}
                已在 uuskills 注册，您将收到含重置链接的邮件。当前为前端演示，接入邮件服务后才会真实发送。
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-full py-3.5 rounded-xl bg-surface-container text-primary font-bold hover:bg-surface-container-high transition-colors"
              >
                返回登录
              </Link>
            </div>
          )}
        </div>

        <Link
          to="/login"
          className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          返回登录
        </Link>
      </motion.div>
    </main>
  );
}
