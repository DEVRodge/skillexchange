import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { clearWechatState, verifyWechatState } from '../lib/oauth';
import WeChatGlyph from '../components/icons/WeChatGlyph';

export default function OAuthWechatCallback() {
  const [searchParams] = useSearchParams();
  const [ready, setReady] = useState(false);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const stateOk = useMemo(() => verifyWechatState(state), [state]);

  useEffect(() => {
    if (code && stateOk) {
      clearWechatState();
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
        <div className="inline-flex p-3 rounded-2xl bg-[#07C160]/15 text-[#07C160] mb-4">
          <WeChatGlyph className="w-10 h-10" />
        </div>

        {!ready ? (
          <p className="text-on-surface-variant">处理中…</p>
        ) : error ? (
          <>
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">微信授权未完成</h1>
            <p className="text-on-surface-variant text-sm mb-6">{error}</p>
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
            <p className="text-on-surface-variant text-sm mb-6">请从登录页重新发起微信一键登录。</p>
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
            <h1 className="font-headline text-xl font-bold text-on-surface mb-2">微信授权成功</h1>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
              已取得临时授权码。请由<strong className="text-on-surface">后端</strong>使用 code 换取
              access_token 并完成用户绑定或注册（开放平台网站应用流程）。
            </p>
            <p className="text-[11px] text-outline break-all bg-surface-container-low rounded-lg p-3 mb-6 text-left font-mono">
              {code}
            </p>
            <Link
              to="/"
              className="inline-block w-full py-3.5 rounded-xl bg-[#07C160] text-white font-bold hover:opacity-95 transition-opacity"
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
