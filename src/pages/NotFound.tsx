import { Link, useLocation } from 'react-router-dom';

export default function NotFound() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 pt-28 pb-24">
      <p className="text-primary font-headline font-extrabold text-6xl md:text-8xl tracking-tight mb-2">
        404
      </p>
      <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface mb-3 text-center">
        页面未找到
      </h1>
      <p className="text-on-surface-variant text-center max-w-md mb-8 text-sm md:text-base leading-relaxed">
        路径{' '}
        <span className="font-mono text-on-surface/90 break-all">{location.pathname}</span>{' '}
        不存在，或该内容已移动。
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-xl bg-primary text-on-primary px-8 py-3 font-bold hover:opacity-95 transition-opacity"
      >
        返回首页
      </Link>
    </div>
  );
}
