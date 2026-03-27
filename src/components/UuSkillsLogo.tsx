import { Link } from 'react-router-dom';

type Variant = 'nav' | 'footer' | 'wordmark';

type Props = {
  /** 导航栏：图标 + skills 字标；页脚：略小；登录/注册：纯字标 */
  variant?: Variant;
  className?: string;
  /** 为 false 时仅渲染字标内容（由外层包 Link） */
  asLink?: boolean;
};

function Mark({ variant }: { variant: Variant }) {
  const iconSize =
    variant === 'footer'
      ? 'h-8 w-8 rounded-lg text-[11px]'
      : 'h-9 w-9 rounded-xl text-sm';
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-primary to-primary-dim font-headline font-extrabold leading-none tracking-tight text-on-primary shadow-sm ring-1 ring-primary/20 ${iconSize}`}
        aria-hidden
      >
        uu
      </span>
      <span
        className={`font-headline font-extrabold tracking-tight text-on-surface ${
          variant === 'footer' ? 'text-lg' : 'text-2xl'
        }`}
      >
        skills
      </span>
    </span>
  );
}

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <span className="font-headline text-3xl font-extrabold tracking-tighter">
        <span className="bg-gradient-to-r from-primary to-primary-dim bg-clip-text text-transparent">uu</span>
        <span className="text-on-surface">skills</span>
      </span>
    </span>
  );
}

export default function UuSkillsLogo({ variant = 'nav', className = '', asLink = true }: Props) {
  const inner =
    variant === 'wordmark' ? (
      <Wordmark />
    ) : (
      <Mark variant={variant} />
    );

  if (!asLink) {
    return (
      <span className={className} aria-label="uuskills">
        {inner}
      </span>
    );
  }

  return (
    <Link to="/" className={`inline-flex items-center ${className}`} aria-label="uuskills 首页">
      {inner}
    </Link>
  );
}
