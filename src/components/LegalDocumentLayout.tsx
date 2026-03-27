import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

type Props = {
  title: string;
  updated: string;
  children: ReactNode;
};

export default function LegalDocumentLayout({ title, updated, children }: Props) {
  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-3xl mx-auto px-6 pt-28 pb-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline mb-10"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>
        <header className="mb-12 border-b border-outline-variant/20 pb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight mb-3">
            {title}
          </h1>
          <p className="text-sm text-on-surface-variant">最近更新：{updated}</p>
        </header>
        <article className="legal-prose text-on-surface">{children}</article>
      </div>
    </div>
  );
}
