/**
 * 第三方 OAuth 跳转地址（需在微信开放平台 / GitHub OAuth App 配置回调 URL）
 * 未配置环境变量时返回 null，由页面提示用户接入后端后再使用
 */

function randomState(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const GITHUB_STATE_KEY = 'oauth_github_state';
const WECHAT_STATE_KEY = 'oauth_wechat_state';

export function buildGithubAuthorizeUrl(): string | null {
  const clientId = import.meta.env.VITE_GITHUB_OAUTH_CLIENT_ID;
  if (!clientId || String(clientId).trim() === '') return null;

  const redirectUri = `${window.location.origin}/oauth/github/callback`;
  const state = randomState();
  sessionStorage.setItem(GITHUB_STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: String(clientId).trim(),
    redirect_uri: redirectUri,
    scope: 'read:user user:email',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

/** 微信开放平台网站应用扫码登录 */
export function buildWechatQrConnectUrl(): string | null {
  const appId = import.meta.env.VITE_WECHAT_OPEN_APP_ID;
  if (!appId || String(appId).trim() === '') return null;

  const redirectUri = encodeURIComponent(`${window.location.origin}/oauth/wechat/callback`);
  const state = randomState();
  sessionStorage.setItem(WECHAT_STATE_KEY, state);

  return `https://open.weixin.qq.com/connect/qrconnect?appid=${String(appId).trim()}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${state}#wechat_redirect`;
}

export function verifyGithubState(returned: string | null): boolean {
  if (!returned) return false;
  const saved = sessionStorage.getItem(GITHUB_STATE_KEY);
  return saved !== null && saved === returned;
}

export function clearGithubState(): void {
  sessionStorage.removeItem(GITHUB_STATE_KEY);
}

export function verifyWechatState(returned: string | null): boolean {
  if (!returned) return false;
  const saved = sessionStorage.getItem(WECHAT_STATE_KEY);
  return saved !== null && saved === returned;
}

export function clearWechatState(): void {
  sessionStorage.removeItem(WECHAT_STATE_KEY);
}
