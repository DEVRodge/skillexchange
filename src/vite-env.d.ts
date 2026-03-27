/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_GITHUB_OAUTH_CLIENT_ID?: string;
  readonly VITE_WECHAT_OPEN_APP_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
