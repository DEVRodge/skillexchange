/**
 * 开发环境下提示当前可能已注入演示数据，便于验证业务闭环。
 */
export default function DemoDataNotice() {
  if (!import.meta.env.DEV) return null;
  try {
    if (localStorage.getItem('uuskills_business_demo_applied_v1') !== '1') return null;
  } catch {
    return null;
  }

  return (
    <div className="bg-amber-500/12 border-b border-amber-600/25 text-center px-4 py-2 text-xs sm:text-sm text-on-surface leading-snug">
      <span className="font-semibold text-amber-900/90">[Dev]</span> 已注入业务演示数据：模拟登录、记住账号、多条技能（含上架/下架）。
      控制台可执行{' '}
      <code className="rounded bg-surface-container px-1 py-0.5 font-mono text-[10px] sm:text-xs">
        __uuskillsResetDemo()
      </code>{' '}
      清空后刷新，或{' '}
      <code className="rounded bg-surface-container px-1 py-0.5 font-mono text-[10px] sm:text-xs">
        __uuskillsApplyDemo()
      </code>{' '}
      强制重新注入；需多看一条消息中心示例可执行{' '}
      <code className="rounded bg-surface-container px-1 py-0.5 font-mono text-[10px] sm:text-xs">
        __uuskillsSeedPreviewMessage()
      </code>
      。
    </div>
  );
}
