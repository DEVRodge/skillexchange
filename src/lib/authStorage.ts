/** 登录页「记住我」：仅保存账号标识，不保存密码 */

const KEY_REMEMBER = 'uuskills_login_remember';
const KEY_ACCOUNT = 'uuskills_login_account_last';

export function loadLoginRemember(): { remember: boolean; account: string } {
  try {
    const remember = localStorage.getItem(KEY_REMEMBER) === 'true';
    const account = localStorage.getItem(KEY_ACCOUNT) ?? '';
    return { remember, account };
  } catch {
    return { remember: false, account: '' };
  }
}

export function saveLoginRemember(remember: boolean, account: string): void {
  try {
    if (remember && account.trim()) {
      localStorage.setItem(KEY_REMEMBER, 'true');
      localStorage.setItem(KEY_ACCOUNT, account.trim());
    } else {
      localStorage.removeItem(KEY_REMEMBER);
      localStorage.removeItem(KEY_ACCOUNT);
    }
  } catch {
    /* ignore quota / private mode */
  }
}
