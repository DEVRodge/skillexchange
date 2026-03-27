import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Github, AlertCircle } from 'lucide-react';
import { clearGithubState, verifyGithubState } from '../lib/oauth';

export default function OAuthGithubCallback() {
  const [searchParams] = useSearchParams();
  const [ready, setReady] = useState(false);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  const stateOk = useMemo(() => verifyGithubState(state), [state]);

  useEffect(() => {
    if (code && stateOk) {
      clearGithubState();
    }
    setReady(true);
  }, [code, stateOk]);

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-surface">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-8 shadow-sm border border-outline-variant/10 text-center"
      >
        <div className="inline-flex p-3 rounded-2xl bg-surface-container mb-4">
          <Github className="w-10 h-10 text-on-surface" />
        </div>

        {!ready ? (
          <p className="text-on-surface-variant">处理中…</p>
        ) : error ? (
          <>
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">GitHub 授权未完成</h1>
            <p className="text-on-surface-variant text-sm mb-2">{error}</p>
            {errorDescription && (
              <p className="text-outline text-xs mb-6 break-words">{errorDescription}</p>
            )}
            <Link to="/login" className="text-primary font-bold hover:underline">
              返回登录
            </Link>
          </>
        ) : !code ? (
          <>
            <div className="flex justify-center mb-3">
              <AlertCircle className="w-10 h-10 text-tertiary" />
            </div>
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">未收到授权码</h1>
            <p className="text-on-surface-variant text-sm mb-6">请从登录页重新发起 GitHub 一键登录。</p>
            <Link to="/login" className="text-primary font-bold hover:underline">
              返回登录
            </Link>
          </>
        ) : !stateOk ? (
          <>
            <div className="flex justify-center mb-3">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">安全校验失败</h1>
            <p className="text-on-surface-variant text-sm mb-6">
              state 与发起登录时不一致，请关闭此页并重新登录。
            </p>
            <Link to="/login" className="text-primary font-bold hover:underline">
              返回登录
            </Link>
          </>
        ) : (
          <>
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">GitHub 授权成功</h1>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
              已取得临时授权码。请由<strong className="text-on-surface">后端</strong>使用{' '}
              <code className="text-xs bg-surface-container px-1 py-0.5 rounded">code</code>{' '}
              换取 access_token 并完成用户绑定或注册。
            </p>
            <p className="text-[11px] text-outline break-all bg-surface-container-low rounded-lg p-3 mb-6 text-left font-mono">
              {code}
            </p>
            <Link
              to="/"
              className="inline-block w-full py-3.5 rounded-xl bg-primary text-on-primary font-bold hover:opacity-95 transition-opacity"
            >
              进入首页
            </Link>
            <Link to="/login" className="block mt-4 text-sm text-primary font-semibold hover:underline">
              返回登录
            </Link>
          </>
        )}
      </motion.div>
    </main>
  );
}
